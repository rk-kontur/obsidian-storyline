# What this is

This is the README about what is different in my extended fork of [Jan Sandström's fantastic StoryLine](https://github.com/PixeroJan/obsidian-storyline). You find Jan's full README [here in this fork](https://github.com/rk-kontur/obsidian-storyline/blob/_storyline-extended/README.md) or [in his original repository](https://github.com/PixeroJan/obsidian-storyline#readme).

This extended version is based on Jan's release **1.11.19** and was created on **9 December 2026** (fork release [1.11.19-km.39](https://github.com/rk-kontur/obsidian-storyline/releases/tag/1.11.19-km.39)). Jan's current version: [![Jan's current version](https://img.shields.io/github/v/release/PixeroJan/obsidian-storyline?label=StoryLine&sort=semver)](https://github.com/PixeroJan/obsidian-storyline/releases/latest)

# What is different from Jan's fantastic original

Everything listed below is added by the fork. Everything else is Jan's work. My massive thanks go to his incredible effort, creating the best plugin for writing in Obsidian - and apart from that: the best writing tool that I know of. If you use it: please support his work!

The things below I added since they complement my personal workflow.

> [!IMPORTANT]
> The fork has its own plugin id (`storyline-km`). Never enable it in the same vault as the original StoryLine. Install and update it with [BRAT](https://github.com/TfTHacker/obsidian42-brat) using `rk-kontur/obsidian-storyline`.

---

## 📚 Volumes: a whole series in one project

### Define volumes as groups of acts
In **Manage story structure → Volumes** you give each volume a title, its first and last act, a word goal and a deadline. Scenes, numbering and file names stay untouched. Prologue and Epilogue belong to no volume. There is also a separate command, **Manage volumes**.

<img width="600" alt="Manage story structure with the Volumes section" src="https://github.com/user-attachments/assets/9256fc92-0fb7-4384-bebe-f655937d8256" />

*Manage story structure with the volume manager*

### One volume filter for every view
Board, Manuscript, Plot Grid, Timeline, Plotlines, Navigator, Statistics, Characters, Locations and Codex all get a volume filter. A choice in one view applies to all of them. Scenes without an act stay visible.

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
With a volume selected, every Statistics section counts only that volume. **All volumes** counts the whole series. A **Volumes** table shows scenes, words, goal, progress, deadline and words per day for each volume, plus the setups still open at the end of each volume.

<img width="600" alt="Volumes section in Statistics" src="https://github.com/user-attachments/assets/94e6fbbf-9e0e-49f9-9dde-04936472907b" />

*Volumes section in Statistics, including setups that span volumes*

### Export a single volume
The Export dialog gets a **Volume** choice, preset to the selected volume, and names the file after it.

<img width="600" alt="Volume choice in the Export dialog" src="https://github.com/user-attachments/assets/44215fc2-74a1-4576-b097-7cfe60205868" />

*Volumes in Export*

> [!NOTE]
> Without `volumes:` in the project file, none of this appears.

---

## ◆ Arc Points: planned beats linked to the scenes that tell them

### Link an Arc Point to its scene ("Realized by")
In the Inspector, an Arc Point gets a **Realized by** dropdown. In the Subway map its diamond then sits at that scene's station, joined to it by a dashed line.

### Filter and mark Arc Points in more views
The Timeline gets the **All / Scenes / Arc Points** filter and the Arc Point badge. The Plot Grid marks Arc Points with a diamond.

### Keep Arc Points out of warnings and exports
- **Statistics → Warnings** has an **Arc points shown / hidden** switch, so planned beats don't count in the plot hole checks.
- The Export dialog has an **Include arc points** option.

---

## 🌒 Off page plotlines: what happens off stage

### Move a plotline off page
Right-click a plotline and choose **Move to off page** (or back to on page). Off page lines get their own zone in the Subway map and their own section in the Plotlines list, and are tinted in Timeline and Plot Grid.

<img width="1514" alt="Subway map with on page and off page zones" src="https://github.com/user-attachments/assets/dd26d3bb-1200-4892-b069-4f29fe8738df" />

*Subway map with on page and off page zones*

| Move off page | Move back on page |
|:---:|:---:|
| <img width="457" alt="Right-click: move plotline off page" src="https://github.com/user-attachments/assets/2b985c3e-9d2f-4263-b0de-dd4984885c52" /> | <img width="485" alt="Right-click: move plotline on page" src="https://github.com/user-attachments/assets/f942389d-c4da-4ee9-91a8-d9d119272a02" /> |

### Track what is still untold
In Statistics, a card counts how many off page stages are already told in scenes (for example "12 / 30"). A section lists each off page line with its open stages.

---

## 🎨 Plotline colours in every view

### Transfer the Board's plotline colours
Go to **Settings → Colors → Plotline color scheme → Transfer plotline colors to**. Six toggles cover Subway map and list, Plot Grid, Timeline, Inspector, Filters and Navigator. All are off by default. A scene that serves several plotlines gets one colour segment per plotline. Your own Plot Grid column colours still take priority.

| Plot Grid | Timeline | Navigator |
|:---:|:---:|:---:|
| <img width="122" alt="Plotline colours in the Plot Grid" src="https://github.com/user-attachments/assets/1ddb04ff-15e9-41be-8748-416dee45a165" /> | <img width="112" alt="Plotline colours in the Timeline" src="https://github.com/user-attachments/assets/76bc6453-836c-4f26-b9e0-257048843563" /> | <img width="80" alt="Plotline colours in the Navigator" src="https://github.com/user-attachments/assets/41e9eccd-8282-4c20-958d-2b33446e42e5" /> |

---

## 🧩 Smaller additions

- **POV counts as a character:** character filters and Timeline swimlanes also find scenes where the character is only the POV.
- **Clearer filter bar:** the groups are labelled **Type** and **State**, and buttons are no longer cut off.
- **Manage story structure:** collapsible sections, a wider dialog and its own command.
- **Delete plotline:** the dialog shows exactly which scenes lose the tag, including inactive scenes and corkboard notes.

## 🛠 Fixes not (yet) in the original

- The Manuscript no longer blanks or jumps when used with Pane Relief's "Maximize active tab".
- Plot Grid keyboard navigation follows the visible rows when rows are sorted, filtered or collapsed.
- Renaming a plotline onto an existing one no longer tags scenes twice.
- Timeline cards no longer list the POV character twice.
- Subway map colours stay stable when filters change or plotlines are hidden.
