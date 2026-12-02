"""Cluster + classify simple chart games, then search the design space for an unbuilt, high-scoring mix.
Feature values are hand-coded 0-2 judgements (see games.csv); 'top' = on 2025-26 charts in the sources found."""
import json, itertools, numpy as np, pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans, AgglomerativeClustering
from sklearn.metrics import silhouette_score, roc_auc_score
from sklearn.decomposition import PCA
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import LeaveOneOut, cross_val_predict

df = pd.read_csv("games.csv"); F = list(df.columns[3:]); X = df[F].values.astype(float); y = df.top.values
sc = StandardScaler().fit(X); Z = sc.transform(X)
out = {"n": len(df), "n_top": int(y.sum())}

# 1) clustering: pick k by silhouette, cross-check KMeans against Ward
sil = {k: float(silhouette_score(Z, KMeans(k, n_init=50, random_state=0).fit_predict(Z))) for k in range(3, 10)}
k = max(sil, key=sil.get); km = KMeans(k, n_init=50, random_state=0).fit(Z); df["cluster"] = km.labels_
ward = AgglomerativeClustering(k).fit_predict(Z)
from sklearn.metrics import adjusted_rand_score
out["silhouette"] = sil; out["k"] = k; out["kmeans_vs_ward_ARI"] = float(adjusted_rand_score(km.labels_, ward))
out["clusters"] = []
for c in range(k):
    m = df.cluster == c; mean = df.loc[m, F].mean(); dev = (mean - df[F].mean()) / (df[F].std() + 1e-9)
    out["clusters"].append({"id": c, "size": int(m.sum()), "top_share": round(float(df.loc[m, "top"].mean()), 2),
        "traits": [f"{f}{'+' if dev[f] > 0 else '-'}" for f in dev.abs().sort_values(ascending=False).index[:5]],
        "games": df.loc[m, "name"].tolist()})
pca = PCA(2).fit(Z); P = pca.transform(Z); df["pc1"], df["pc2"] = P[:, 0], P[:, 1]
out["pca_var"] = [round(float(v), 3) for v in pca.explained_variance_ratio_]

# 2) supervised: what separates current chart games from past hits (leave-one-out)
lr = LogisticRegression(C=0.5, max_iter=2000); rf = RandomForestClassifier(500, min_samples_leaf=2, random_state=0)
p_lr = cross_val_predict(lr, Z, y, cv=LeaveOneOut(), method="predict_proba")[:, 1]
p_rf = cross_val_predict(rf, X, y, cv=LeaveOneOut(), method="predict_proba")[:, 1]
out["loo_auc"] = {"logreg": round(float(roc_auc_score(y, p_lr)), 3), "forest": round(float(roc_auc_score(y, p_rf)), 3)}
out["loo_acc"] = {"logreg": round(float(((p_lr > .5) == y).mean()), 3), "forest": round(float(((p_rf > .5) == y).mean()), 3),
                  "baseline": round(float(max(y.mean(), 1 - y.mean())), 3)}
lr.fit(Z, y); rf.fit(X, y)
out["logreg_coef"] = {f: round(float(c), 2) for f, c in sorted(zip(F, lr.coef_[0]), key=lambda t: -t[1])}
out["forest_importance"] = {f: round(float(c), 3) for f, c in sorted(zip(F, rf.feature_importances_), key=lambda t: -t[1])}
score = lambda A: (lr.predict_proba(sc.transform(A))[:, 1] + rf.predict_proba(A)[:, 1]) / 2

# 3) gap search: enumerate feasible designs, keep high score AND far from every existing game
rng = np.random.default_rng(0); N = 300000; C = rng.integers(0, 3, size=(N, len(F))).astype(float); i = {f: n for n, f in enumerate(F)}
for b in ["grid", "endless"]: C[:, i[b]] = np.minimum(C[:, i[b]], 1)
C[:, [i[f] for f in ["tap", "drag", "steer", "aim", "social", "sim"]]] = 0
C[np.arange(N), np.array([i[f] for f in ["tap", "drag", "steer", "aim"]])[rng.integers(0, 4, N)]] = 1
C[:, i["meta"]] = np.minimum(C[:, i["meta"]], 1)
for f in ["order", "sort", "fit", "match", "merge", "logic", "physics", "chain", "luck"]: C[:, i[f]] *= rng.random(N) < .45   # sparse designs, like real games
inp = C[:, [i["tap"], i["drag"], i["steer"], i["aim"]]].sum(1)
ok = (inp == 1) & (C[:, i["social"]] == 0) & (C[:, i["sim"]] == 0) & (C[:, i["meta"]] <= 1)            # one input, solo, prototype-sized
ok &= ~((C[:, i["steer"]] == 1) & (C[:, i["realtime"]] == 0)) & ~((C[:, i["realtime"]] == 2) & (C[:, i["logic"]] == 2))
ok &= (C[:, [i[f] for f in ["order", "sort", "fit", "match", "merge", "logic"]]] > 0).sum(1).__le__(2)   # at most 2 core mechanics
ok &= (C[:, [i[f] for f in ["order", "sort", "fit", "match", "merge", "logic", "physics"]]].sum(1) > 0)
C = np.unique(C[ok], axis=0); s = score(C)
d = np.sqrt(((sc.transform(C)[:, None, :] - Z[None, :, :]) ** 2).sum(2)); nov = d.min(1); near = d.argmin(1)
cand = pd.DataFrame(C, columns=F); cand["score"] = s; cand["novelty"] = nov; cand["nearest"] = df.name.values[near]
out["candidates"] = int(len(cand)); out["novelty_median_between_existing"] = round(float(np.median(np.sort(
    np.sqrt(((Z[:, None] - Z[None]) ** 2).sum(2)) + np.eye(len(Z)) * 99, axis=1)[:, 0])), 2)
gap = cand[(cand.score >= cand.score.quantile(.9)) & (cand.novelty >= cand.novelty.quantile(.5))]
out["gap_region_size"] = int(len(gap))
out["gap_feature_rates"] = {f: round(float((gap[f] > 0).mean()), 2) for f in F}
out["all_feature_rates"] = {f: round(float((cand[f] > 0).mean()), 2) for f in F}
out["gap_by_input"] = {f: round(float(gap[f].mean()), 2) for f in ["tap", "drag", "steer", "aim"]}
aimgap = gap[gap.aim == 1]; out["aim_gap_feature_rates"] = {f: round(float((aimgap[f] > 0).mean()), 2) for f in F}; out["aim_gap_size"] = int(len(aimgap))

# 4) named concepts scored the same way (the last few are comparison baselines)
concepts = {
 "P: aim-shot knocks blocks into a sort-3 tray, untimed, endless (PROTOTYPE)": dict(aim=1, grid=1, physics=1, sort=2, order=1, match=1, chain=1, endless=1, fail=1, luck=1),
 "A: aim-shot + arrow chain reaction, untimed, endless (first idea, dropped)": dict(aim=1, grid=1, physics=1, order=2, chain=2, endless=1, fail=1, luck=1, logic=1),
 "B: real-time paddle breakout + sort tray":                           dict(steer=1, realtime=2, grid=1, physics=1, sort=2, match=1, chain=1, fail=1),
 "C: tap-to-trigger arrow chains, endless (no aiming)":                dict(tap=1, grid=1, order=2, chain=2, endless=1, fail=1, luck=1, logic=1),
 "D: drag-place blocks + colour sort, endless":                        dict(drag=1, grid=1, fit=2, sort=2, chain=1, endless=1, fail=1, luck=1),
 "E: physics drop + sort-by-colour merge":                             dict(drag=1, physics=2, sort=2, merge=1, chain=2, endless=1, fail=1, luck=1),
 "F: reflex tap flyer (baseline)":                                     dict(tap=1, realtime=2, endless=1, fail=2),
}
out["concepts"] = {}
for name, kv in concepts.items():
    v = np.array([[kv.get(f, 0) for f in F]], float); dd = np.sqrt(((sc.transform(v) - Z) ** 2).sum(1)); o = dd.argsort()[:3]
    out["concepts"][name] = {"score": round(float(score(v)[0]), 3), "score_pctile": round(float((s < score(v)[0]).mean()), 3),
        "novelty": round(float(dd.min()), 2), "novelty_pctile": round(float((nov < dd.min()).mean()), 3),
        "nearest": [f"{df.name[j]} ({dd[j]:.2f})" for j in o]}
df.to_csv("games_clustered.csv", index=False); json.dump(out, open("results.json", "w"), indent=1, ensure_ascii=False)
print(json.dumps(out, indent=1, ensure_ascii=False))
