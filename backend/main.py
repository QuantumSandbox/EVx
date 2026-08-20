import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.middleware.cors import CORSMiddleware

from routes import passport, health
from database import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="EV Battery Digital Passport API",
    description="Explainable EV Battery Health, Safety & Second-Life Digital Passport",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(passport.router)


@app.get("/", response_class=HTMLResponse)
def root():
    return """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>EV Battery Digital Passport API</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; display:flex; justify-content:center; align-items:center; min-height:100vh; margin:0; background:#0f172a; color:#e2e8f0; }
    .container { text-align:center; padding: 2rem; }
    h1 { color:#3b82f6; font-size: 2rem; margin-bottom: 0.5rem; }
    p { color:#94a3b8; margin: 0.5rem 0; }
    a { color:#93c5fd; font-size: 1.1rem; text-decoration: none; }
    .badge { display:inline-block; background:#1e293b; border:1px solid #334155; border-radius:999px; padding:0.25rem 0.75rem; font-size:0.85rem; color:#94a3b8; margin-top:1rem; }
  </style>
</head>
<body>
  <div class="container">
    <h1>EV Battery Digital Passport API</h1>
    <p>Backend running on <strong>port 8013</strong></p>
    <a href="/docs">→ Open API Docs (Swagger)</a><br><br>
    <a href="/health">Health Check</a>
    <div class="badge">v1.0.0</div>
  </div>
</body>
</html>"""