import os
from flask import Flask, render_template, jsonify
import feedparser
import requests

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/release-notes")
def get_release_notes():
    try:
        # Fetch the feed
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        }
        response = requests.get(FEED_URL, headers=headers, timeout=15)
        response.raise_for_status()
        
        # Parse the feed
        feed = feedparser.parse(response.content)
        
        notes = []
        for entry in feed.entries:
            # Get the content. Feedparser normalizes content and summary
            content = ""
            if 'content' in entry:
                content = entry.content[0].value
            elif 'summary' in entry:
                content = entry.summary
                
            notes.append({
                "id": entry.get("id", ""),
                "title": entry.get("title", "BigQuery Update"),
                "updated": entry.get("updated", entry.get("published", "")),
                "link": entry.get("link", ""),
                "content": content
            })
            
        return jsonify({
            "status": "success",
            "title": feed.feed.get("title", "BigQuery Release Notes"),
            "notes": notes
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
