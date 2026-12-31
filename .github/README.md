# What this is

This is the README about what is different in my extended fork of [Jan Sandström's fantastic StoryLine](https://github.com/PixeroJan/obsidian-storyline). You find Jan's full README [here in this fork](https://github.com/rk-kontur/obsidian-storyline/blob/_storyline-extended/README.md) or [in his original repository](https://github.com/PixeroJan/obsidian-storyline#readme).

This extended version is based on Jan's release **1.11.24** and was created on **31 December 2026** (fork release [1.11.24-km.41](https://github.com/rk-kontur/obsidian-storyline/releases/tag/1.11.24-km.41)). Jan's current version: [![Jan's current version](https://img.shields.io/github/v/release/PixeroJan/obsidian-storyline?label=StoryLine&sort=semver)](https://github.com/PixeroJan/obsidian-storyline/releases/latest)

# What is different from Jan's fantastic original

Since 1.11.21 Jan's original has its own volumes, off page plotlines, **Realized by**, plotline colours in other views and Arc Point filter. The fork uses his version of these and builds on it. Everything listed below is added by the fork. Everything else is Jan's work. My massive thanks go to his incredible effort, creating the best plugin for writing in Obsidian - and apart from that: the best writing tool that I know of. If you use it: please support his work!

The things below I added since they complement my personal workflow.

> [!IMPORTANT]
> The fork has its own plugin id (`storyline-km`). Never enable it in the same vault as the original StoryLine. Install and update it with [BRAT](https://github.com/TfTHacker/obsidian42-brat) using `rk-kontur/obsidian-storyline`.

---

## 📚 Volumes: a whole series in one project

Volumes themselves (groups of acts with title, goal and deadline) are part of the original. The fork adds the following.

### One volume filter for every view
The volume dropdown of the original also works in Characters, Locations, Codex and the Navigator, and every open view shows the same selection. The Navigator lists only the plotlines, chapters and progress of that volume.

| Volume filter | Navigator |
|:---:|:---:|
| <img width="191" alt="Volume filter dropdown" src="https://github.com/user-attachments/assets/bc09bdfb-5a91-4bdc-ad05-70d6e4228904" /> | <img width="479" alt="Volume dropdown and divider in the Navigator" src="https://github.com/user-attachments/assets/4cc07b73-956d-4624-95a5-bc1acd3a7946" /> |
| *Set once, applies to all views* | *Progress, plotlines and chapters follow the selected volume* |

### See where each volume begins and ends
Timeline, Board, Manuscript, Plot Grid and Navigator show a titled band where a volume starts and a line where it ends. The Subway map adds the volume name to its act labels. Scene cards get a small volume badge ("V2").

| Board (Kanban) | Timeline |
|:---:|:---:|
| <img width="114" alt="Volume divider on the Board" src="https://github.com/user-attachments/assets/300d070a-b682-419a-8a41-bc0b01164bb1" /> | <img width="519" alt="Volume divider in the Timeline" src="https://github.com/user-attachments/assets/1180511a-ea57-45a2-ab04-353f33643d1a" /> |

<img width="550" alt="Volume divider in the Plot Grid" src="https://github.com/user-attachments/assets/fc0b655b-1094-4d78-a891-4e98a2b17af9" />

*Volume divider in the Plot Grid*

<img width="547" alt="Volume divider in the Manuscript" src="https://github.com/user-attachments/assets/7ce1407b-a99d-48a2-a952-12ce02a94699" />

*Volume divider in the Manuscript*

<img width="551" alt="Volume and act labels in the Subway map" src="https://github.com/user-attachments/assets/0dd6f874-bf40-44db-9867-d6f958d42698" />

*Volume and act labels in the Subway map*

### Statistics per volume
A **Volumes** table shows scenes, words (or characters), goal, progress, deadline and the daily amount for each volume, plus the setups still open at the end of each volume.

<img width="600" alt="Volumes section in Statistics" src="https://github.com/user-attachments/assets/94e6fbbf-9e0e-49f9-9dde-04936472907b" />

*Volumes section in Statistics, including setups that span volumes*

### Export a single volume
The Export dialog gets a **Volume** choice, preset to the selected volume, exports only the scenes in its acts and names the file after it.

<img width="600" alt="Volume choice in the Export dialog" src="https://github.com/user-attachments/assets/44215fc2-74a1-4576-b097-7cfe60205868" />

*Volumes in Export*

> [!NOTE]
> Without `volumes:` in the project file, none of this appears.

---

## ◆ Arc Points in the Subway map

An Arc Point that is linked to a scene with **Realized by** sits at that scene's station in the Subway map, joined to it by a dashed line.

<img width="1514" alt="Subway map with realized Arc Points and off page zone" src="https://github.com/user-attachments/assets/dd26d3bb-1200-4892-b069-4f29fe8738df" />

*Realized Arc Points at the station of their scene (screenshot from an earlier release)*

---

## 🧩 Smaller additions

- **Clearer filter bar:** the groups are labelled **Type** and **State**, and buttons are no longer cut off.
- **Plot Grid:** plotline columns without content in the selected volume are hidden, with a hint to show them.
- **Delete and rename plotline:** the dialog shows which scenes are affected, per volume, including inactive scenes and corkboard notes.
- **Warnings:** a switch in **Statistics → Warnings** shows or hides Arc Points without opening the settings.
- **Command "Manage volumes".**
- **Export without notes to yourself:** tasks (`- [ ]`, with everything indented below) and `%%comments%%` in scenes are left out of every export and of the word count. **Include tasks (- [ ])** in the Export dialog brings the tasks back.
- **For other plugins:** `isEntityBeingEdited(path)` and the workspace event `storyline-km:entity-editing` tell when a character, location or codex entry is being edited.

## 🛠 Fixes not (yet) in the original

- Dragging in the Timeline's chronological order keeps the order of scenes hidden by the volume or Arc Point filter.
- Setup and payoff links into another volume are not reported as missing while a volume is selected.
- Plot Grid row headers match the selection when rows are filtered or sorted, and Tab skips collapsed rows.
- Characters, Locations and Codex show a change made elsewhere right after their own save, instead of overwriting it with the next one; the Codex does not save entries that were only looked at.
- The writing sprint counts from the project total, also with a volume selected.
- Tag pills in the Subway map have the same colour as their plotline.
