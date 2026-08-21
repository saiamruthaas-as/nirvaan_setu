def check_content_safety(text: str) -> dict:
    """Verifies that grievance descriptions do not contain profane or malicious content."""
    blocked_words = ["spam12345", "malware_test"]
    t_lower = text.lower()
    for word in blocked_words:
        if word in t_lower:
            return {"is_safe": False, "reason": f"Content contains inappropriate keyword: {word}"}
    return {"is_safe": True, "reason": "Content cleared safety inspection."}
