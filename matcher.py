"""
AI Matching Engine for Skillmate (Cosmo Hacks 2026)

Scoring Formula (0 - 100%):
  45% Mutual Skill Complementarity (User A learns what B offers & vice versa)
  35% Semantic Bio/Goal Similarity (TF-IDF + Cosine Similarity via scikit-learn)
  20% Hyperlocal Distance Decay (Haversine formula within selected radius)
"""
import math
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates great-circle distance between two coordinates in kilometers."""
    r = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = (
        math.sin(dphi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    )
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def compute_matches(target_user: dict, candidates: list[dict], radius_km: float = 10.0) -> list[dict]:
    """
    Ranks candidate students against target_user within radius_km.
    Returns each match with an explainable breakdown and human-readable reason.
    """
    nearby = []
    for c in candidates:
        if c["id"] == target_user["id"]:
            continue
        dist = haversine_km(
            target_user["lat"], target_user["lon"],
            c["lat"], c["lon"]
        )
        if dist <= radius_km:
            nearby.append((c, dist))

    if not nearby:
        return []

    def build_doc(u: dict) -> str:
        return " ".join([u.get("bio", "")] + u.get("offering", []) + u.get("learning", []))

    docs = [build_doc(target_user)] + [build_doc(c) for c, _ in nearby]
    vectorizer = TfidfVectorizer(stop_words="english")
    tfidf_matrix = vectorizer.fit_transform(docs)
    similarities = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()

    target_learning = {s.lower() for s in target_user.get("learning", [])}
    target_offering = {s.lower() for s in target_user.get("offering", [])}

    results = []
    for idx, (c, dist) in enumerate(nearby):
        cand_offering = {s.lower() for s in c.get("offering", [])}
        cand_learning = {s.lower() for s in c.get("learning", [])}

        # Skill complementarity: how much of what A wants does B offer (and vice versa)
        a_learns_from_b = target_learning & cand_offering
        b_learns_from_a = cand_learning & target_offering
        denom = max(len(target_learning) + len(cand_learning), 1)
        skill_score = (len(a_learns_from_b) + len(b_learns_from_a)) / denom

        bio_score = float(similarities[idx])
        dist_score = max(0.0, 1.0 - (dist / max(radius_km, 0.1)))

        final_score = round((0.45 * skill_score + 0.35 * bio_score + 0.20 * dist_score) * 100, 1)

        reasons = []
        if a_learns_from_b:
            reasons.append(f"offers {', '.join(sorted(a_learns_from_b))}")
        if b_learns_from_a:
            reasons.append(f"wants to learn {', '.join(sorted(b_learns_from_a))}")
        reasons.append(f"{dist:.1f} km away")
        if c.get("is_verified"):
            reasons.append("Verified Student")

        results.append({
            "user_id": c["id"],
            "name": c["name"],
            "college": c.get("college", ""),
            "is_verified": c.get("is_verified", False),
            "distance_km": round(dist, 2),
            "match_score": final_score,
            "why_matched": " • ".join(reasons),
        })

    results.sort(key=lambda x: x["match_score"], reverse=True)
    return results
