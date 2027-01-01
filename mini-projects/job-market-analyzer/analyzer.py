"""Project 15: Local Job Market Posting Analyzer.

Groups job postings with K-Means and Complete-Link HAC, scores both against
the true fields, and matches a new job ad to one of the K-Means clusters.
"""

from pathlib import Path

import pandas as pd
from sklearn.cluster import AgglomerativeClustering, KMeans
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import rand_score

CSV_PATH = Path(__file__).with_name("jobs.csv")
K = 3
SEED = 42

MENU = """
===== Local Job Market Posting Analyzer =====
1. Show Job Clusters
2. Show Evaluation Metrics
3. Predict New Job Ad
4. Exit"""


def purity_score(true_labels, clusters):
    """Share of postings that belong to the majority field of their cluster."""
    table = pd.crosstab(pd.Series(list(clusters)), pd.Series(list(true_labels)))
    return table.max(axis=1).sum() / len(true_labels)


class JobAnalyzer:
    def __init__(self, csv_path=CSV_PATH):
        self.jobs = pd.read_csv(csv_path)

        # True Field is left out on purpose: it is used only for evaluation.
        text = self.jobs["Title"] + " " + self.jobs["Description"]

        # Lowercases, drops punctuation and stop words, and L2-normalizes.
        self.vectorizer = TfidfVectorizer(lowercase=True, stop_words="english")
        self.matrix = self.vectorizer.fit_transform(text)

        # 10 starts avoid poor initial centroids; the seed makes runs repeatable.
        self.kmeans = KMeans(n_clusters=K, n_init=10, random_state=SEED)
        hac = AgglomerativeClustering(
            n_clusters=K, metric="cosine", linkage="complete"
        )
        self.clusters = {
            "K-Means": self.kmeans.fit_predict(self.matrix),
            "HAC (Complete-Link)": hac.fit_predict(self.matrix.toarray()),
        }

    def top_keywords(self, cluster, n=5):
        """Highest-weighted terms in a K-Means centroid."""
        terms = self.vectorizer.get_feature_names_out()
        order = self.kmeans.cluster_centers_[cluster].argsort()[::-1]
        return [terms[i] for i in order[:n]]

    def metrics(self):
        """{method: (purity, rand index)}"""
        truth = self.jobs["True Field"]
        return {
            method: (purity_score(truth, labels), rand_score(truth, labels))
            for method, labels in self.clusters.items()
        }

    def predict(self, text):
        """K-Means cluster of a new ad, or None if it shares no known words."""
        vector = self.vectorizer.transform([text])  # transform only, never refit
        if vector.nnz == 0:
            return None
        return int(self.kmeans.predict(vector)[0])

    def titles_in(self, method, cluster):
        return self.jobs.loc[self.clusters[method] == cluster, "Title"].tolist()


def show_clusters(analyzer):
    for method in analyzer.clusters:
        print(f"\n--- {method} ---")
        for cluster in range(K):
            titles = analyzer.titles_in(method, cluster)
            print(f"\nCluster {cluster} ({len(titles)} jobs)")
            if method == "K-Means":
                print("  Keywords:", ", ".join(analyzer.top_keywords(cluster)))
            for title in titles:
                print("  -", title)


def show_metrics(analyzer):
    print(f"\n{'Method':<22}{'Purity':>8}{'Rand Index':>13}")
    for method, (purity, rand) in analyzer.metrics().items():
        print(f"{method:<22}{purity:>8.3f}{rand:>13.3f}")


def predict_job(analyzer):
    text = input("\nPaste the job ad on one line: ").strip()
    if not text:
        print("No text entered.")
        return
    cluster = analyzer.predict(text)
    if cluster is None:
        print("No match: this ad shares no words with the dataset.")
        return
    print(f"\nBest match: Cluster {cluster}")
    print("Top keywords:", ", ".join(analyzer.top_keywords(cluster)))
    print("Similar jobs:")
    for title in analyzer.titles_in("K-Means", cluster):
        print("  -", title)


def main():
    analyzer = JobAnalyzer()
    actions = {"1": show_clusters, "2": show_metrics, "3": predict_job}
    try:
        while True:
            print(MENU)
            choice = input("Choose an option (1-4): ").strip()
            if choice == "4":
                break
            if choice in actions:
                actions[choice](analyzer)
            else:
                print("Please enter 1, 2, 3 or 4.")
    except (EOFError, KeyboardInterrupt):
        print()
    print("Goodbye!")


if __name__ == "__main__":
    main()
