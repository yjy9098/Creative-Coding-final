#This function cleans and organizes the player names by removing extra spaces, empty names, and duplicate names.

def clean_names(names):
    cleaned = []
    for name in names:
        name = name.strip()
        if name and name not in cleaned:
            cleaned.append(name)
    return cleaned
