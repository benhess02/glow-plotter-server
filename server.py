import os
from flask import Flask, jsonify, request, Response
from dotenv import load_dotenv
import requests

load_dotenv()

PLOTTER_ADDR = os.getenv("PLOTTER_ADDR")
TAILNET_PROXY = os.getenv("TAILNET_PROXY")

proxies = {}
if TAILNET_PROXY:
    proxies = {
        "http": TAILNET_PROXY,
        "https": TAILNET_PROXY
    }

app = Flask(__name__, static_folder="static", static_url_path="")

@app.get("/")
def index_route():
    return app.send_static_file("index.html")

@app.get("/api/plots")
def get_plots():
    try:
        r = requests.get(
            f"{PLOTTER_ADDR}/plots",
            timeout=10,
            proxies=proxies
        )
        r.raise_for_status()
    except requests.RequestException as e:
        return jsonify(error=str(e)), 502

    return jsonify(r.json()), r.status_code

@app.post("/api/submit")
def submit_plot():
    try:
        response = {}
        for name, value in request.headers:
            response[name] = value
        return jsonify(response)
        submission = request.json
        if "X-Forwarded-Access-Token" in request.headers:
            token = request.headers.get("X-Forwarded-Access-Token")
            userinfo_response = requests.get(
                "https://batchmate.id/oauth/userinfo",
                headers={"Authorization": f"Bearer {token}"},
            )
            userinfo_response.raise_for_status()
            claims = userinfo_response.json()
            submission["author"] = claims.get("given_name") or claims["name"]

        r = requests.post(
            f"{PLOTTER_ADDR}/submit",
            data=submission,
            timeout=10,
            proxies=proxies
        )
        r.raise_for_status()
    except requests.RequestException as e:
        return jsonify(error=str(e)), 502

    return jsonify(r.json()), r.status_code

@app.get("/api/image/<plot_id>")
def get_image(plot_id):
    r = requests.get(
        f"{PLOTTER_ADDR}/image/{plot_id}",
        stream=True,
        timeout=10,
        proxies=proxies
    )
    return Response(
        r.iter_content(chunk_size=8192),
        status=r.status_code,
        content_type=r.headers.get("Content-Type"),
    )

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080)