# Local Job Market Posting Analyzer

Mini Project 15. Groups 18 job postings into 3 fields with K-Means and
Complete-Link hierarchical clustering on TF-IDF vectors.

```bash
pip install -r requirements.txt
python analyzer.py
```

- `jobs.csv`: the postings (`Title`, `Description`, `True Field`). The true field is used only for scoring.
- `analyzer.py`: clustering, Purity and Rand Index, and the menu.
