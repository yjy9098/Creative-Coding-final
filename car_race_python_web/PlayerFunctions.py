"""Player list functions used by the Flask game."""


def clean_names(names):
    """Remove blank names and duplicate names."""
    cleaned = []
    for name in names:
        name = name.strip()
        if name and name not in cleaned:
            cleaned.append(name)
    return cleaned
