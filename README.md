# BigQuery Release Notes Tracker

A premium, modern web application built using Python Flask, plain HTML5, Vanilla JavaScript, and Vanilla CSS. It fetches the latest Google Cloud BigQuery Release Notes from the official XML feed, categorizes them, and provides an interactive platform to select notes and compose/share drafts directly to Twitter/X.

## Features

- **Live XML Feed Syncing**: Fetches live release notes directly from `https://docs.cloud.google.com/feeds/bigquery-release-notes.xml`.
- **Dynamic Category Tagging**: Automatically detects and badges release notes into relevant tags:
  - `Feature` (New releases and features)
  - `Changed` (Updates, modifications, optimizations)
  - `Deprecated` (Upcoming deprecations, removals)
  - `General` (General announcements)
- **Instant Keyword Search**: Fast client-side searching by title or details.
- **Visual Filters**: Easily filter release notes by their tags.
- **Embedded Tweet Composer**:
  - Automatically drafts tweets for selected release notes.
  - Supports multiple custom templates (`Default`, `Hype`, and `Brief`).
  - Active character counter (up to 280 characters) with color warnings.
  - **Copy-to-Clipboard** with animated toast notifications.
  - **Direct Tweeting** through Twitter Web Intents.
- **Interactive UI**: Gorgeous dark theme design with glassmorphic cards, custom scrollbars, skeleton load states, and a refresh spinner.

## Project Structure

- `app.py`: Flask server backend that parses the Atom feed using `requests` and `feedparser`.
- `templates/index.html`: Desktop-optimized dual-panel HTML5 layout that dynamically adapts for mobile views.
- `static/css/style.css`: Clean, hand-crafted vanilla CSS stylesheet.
- `static/js/main.js`: Main state and DOM event logic.
- `requirements.txt`: Python package dependencies.
- `.gitignore`: Configured ignores.

## Local Setup & Run Instructions

### Prerequisites
- Python 3.8 or above installed on your machine.

### Installation

1. Clone this repository (if not already cloned):
   ```bash
   git clone https://github.com/kaush15/bigquery-release-notes.git
   cd bigquery-release-notes
   ```

2. Create and activate a Python virtual environment:
   - **Windows PowerShell**:
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. Install the required libraries:
   ```bash
   pip install -r requirements.txt
   ```

### Running the App

Start the Flask server:
```bash
python app.py
```

The application will launch locally at:
👉 **[http://127.0.0.1:5000](http://127.0.0.1:5000)**

## License
MIT License. Feel free to use and customize!
