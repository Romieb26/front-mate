"""Prueba de integración web + API + base de datos (CA-09).

Recorre el flujo real en un navegador: el docente asigna una práctica con los 9 laboratorios
(por la API) y el estudiante la resuelve en la interfaz, laboratorio por laboratorio. Al final se
comprueban las métricas que calcula el servidor.

Requisitos: la API con datos demo (`python -m app.init_db --demo`) y el front corriendo.
    pip install pytest playwright && playwright install chromium
    LIMD_WEB=http://localhost:5173 LIMD_API=http://localhost:8000 pytest e2e -q
Con el despliegue completo (Nginx): LIMD_WEB=http://localhost:8080 LIMD_API=http://localhost:8080/api
"""
import json
import os
import time
import urllib.request

import pytest
from playwright.sync_api import Page, expect

WEB = os.environ.get("LIMD_WEB", "http://localhost:5173")
API = os.environ.get("LIMD_API", "http://localhost:8000")
PASSWORD = os.environ.get("LIMD_DEMO_PASSWORD", "Limd2026!")
LABS = ["logica", "conjuntos", "relaciones", "funciones", "grafos", "arboles", "conteo", "recurrencias", "booleana"]

# Una respuesta correcta por reto (las mismas que usan las pruebas del backend).
ANSWERS = {
    "logica.sin_implicacion": {"expression": "¬P ∨ Q"},
    "logica.sin_conjuncion": {"expression": "¬P ∨ ¬Q"},
    "logica.sin_bicondicional": {"expression": "(P → Q) ∧ (Q → P)"},
    "logica.sin_disyuncion": {"expression": "¬P ∧ ¬Q"},
    "conjuntos.interseccion_2": {"A": "1, 2, 3, 4", "B": "3, 4, 5"},
    "conjuntos.disjuntos": {"A": "1, 2, 3", "B": "4, 5, 6"},
    "conjuntos.subconjunto": {"A": "1, 2, 3, 4, 5", "B": "1, 2"},
    "conjuntos.union_7": {"A": "1, 2, 3, 4", "B": "4, 5, 6, 7"},
    "relaciones.equivalencia_2": {"elements": "1, 2, 3, 4", "pairs": "(1,1),(2,2),(3,3),(4,4),(1,2),(2,1),(3,4),(4,3)"},
    "relaciones.orden_parcial": {"elements": "1, 2, 3", "pairs": "(1,1),(2,2),(3,3),(1,2),(1,3),(2,3)"},
    "relaciones.no_transitiva": {"elements": "1, 2, 3", "pairs": "(1,1),(2,2),(3,3),(1,2),(2,1),(2,3),(3,2)"},
    "relaciones.simetrica_no_reflexiva": {"elements": "1, 2, 3", "pairs": "(1,2),(2,1)"},
    "funciones.inyectiva": {"domain": "1, 2, 3", "codomain": "a, b, c, d", "map": "1:a, 2:b, 3:c"},
    "funciones.sobreyectiva": {"domain": "1, 2, 3, 4", "codomain": "a, b", "map": "1:a, 2:a, 3:b, 4:b"},
    "funciones.biyectiva": {"domain": "1, 2, 3", "codomain": "a, b, c", "map": "1:b, 2:c, 3:a"},
    "funciones.ninguna": {"domain": "1, 2, 3", "codomain": "x, y, z", "map": "1:x, 2:x, 3:y"},
    "grafos.arbol_5": {"vertices": "A, B, C, D, E", "edges": "A-B, B-C, C-D, D-E"},
    "grafos.ciclo_4": {"vertices": "A, B, C, D", "edges": "A-B, B-C, C-D, D-A"},
    "grafos.camino_5": {"vertices": "A, B, C, D", "edges": "A-B:2, B-D:3, A-C:4, C-D:4"},
    "grafos.euler": {"vertices": "A, B, C, D", "edges": "A-B, B-C, C-D"},
    "arboles.altura_3": {"values": "4, 2, 6, 1, 3, 5, 7"},
    "arboles.degenerado": {"values": "1, 2, 3, 4, 5"},
    "arboles.preorden": {"values": "4, 2, 1, 3, 6, 5, 7"},
    "conteo.comite": {"kind": "Combinación", "n": "8", "r": "3"},
    "conteo.cargos": {"kind": "Permutación", "n": "10", "r": "3"},
    "conteo.manos": {"kind": "Combinación", "n": "12", "r": "5"},
    "conteo.podio": {"kind": "Permutación", "n": "6", "r": "4"},
    "recurrencias.lineal": {"kind": "Lineal", "a": "1", "c": "2", "d": "1", "terms": "10"},
    "recurrencias.fibonacci": {"kind": "Fibonacci", "a": "2", "b": "2", "terms": "8"},
    "recurrencias.aritmetica": {"kind": "Aritmética", "a": "2", "c": "2", "d": "1", "terms": "5"},
    "booleana.mayoria": {"expression": "(P ∧ (Q ∨ R)) ∨ (Q ∧ R)"},
    "booleana.tautologia": {"expression": "P ∨ ¬P ∨ (Q ∧ R)"},
    "booleana.simplificar": {"expression": "P"},
    "booleana.contradiccion": {"expression": "P ∧ ¬P ∧ Q"},
}


def call(method, path, body=None, token=None):
    req = urllib.request.Request(API + path, method=method,
                                 data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Content-Type": "application/json",
                                          **({"Authorization": f"Bearer {token}"} if token else {})})
    with urllib.request.urlopen(req, timeout=10) as r:
        return json.loads(r.read() or "null")


def token(email):
    return call("POST", "/auth/login", {"email": email, "password": PASSWORD})["access_token"]


@pytest.fixture(scope="module")
def practice():
    """El docente crea y asigna una práctica con un reto de cada laboratorio."""
    t = token("docente@limd.edu.mx")
    group = call("GET", "/groups", token=t)[0]
    title = f"Práctica integral E2E {int(time.time())}"
    p = call("POST", "/practices", {"title": title, "activities": [
        {"title": f"Reto de {lab}", "lab_key": lab} for lab in LABS]}, token=t)
    asg = call("POST", f"/practices/{p['id']}/assignments", {"group_id": group["id"], "max_attempts": 2}, token=t)
    return {"title": title, "assignment": asg, "group": group, "teacher_token": t}


def fill(page: Page, lab: str, a: dict):
    box = page.locator(".logic-lab")
    inputs = box.locator("input.logic-expression-input")
    areas = box.locator("textarea")
    if lab in ("logica", "booleana"):
        inputs.nth(0).fill(a["expression"])
    elif lab == "conjuntos":
        inputs.nth(0).fill(a["A"])
        inputs.nth(1).fill(a["B"])
    elif lab == "relaciones":
        inputs.nth(0).fill(a["elements"])
        areas.nth(0).fill(a["pairs"])
    elif lab == "funciones":
        inputs.nth(0).fill(a["domain"])
        inputs.nth(1).fill(a["codomain"])
        areas.nth(0).fill(a["map"])
    elif lab == "grafos":
        inputs.nth(0).fill(a["vertices"])
        areas.nth(0).fill(a["edges"])
    elif lab == "arboles":
        box.locator("select").first.select_option("ABB")
        areas.nth(0).fill(a["values"])
    elif lab == "conteo":
        box.locator("select").first.select_option(a["kind"])
        inputs.nth(0).fill(a["n"])
        inputs.nth(1).fill(a["r"])
    elif lab == "recurrencias":
        box.locator("select").first.select_option(a["kind"])
        names = ["a", "b", "terms"] if a["kind"] == "Fibonacci" else ["a", "c", "d", "terms"]
        for i, k in enumerate(names):
            inputs.nth(i).fill(a[k])


def test_student_solves_all_labs(page: Page, practice):
    st = token("estudiante@limd.edu.mx")
    page.goto(WEB)
    page.get_by_placeholder("usuario@limd.edu.mx").fill("estudiante@limd.edu.mx")
    page.get_by_placeholder("Ingresa tu contraseña").fill(PASSWORD)
    page.get_by_role("button", name="Iniciar sesión").click()
    page.get_by_text("Prácticas asignadas").first.click()
    card = page.locator(".practice-card", has_text=practice["title"])
    expect(card).to_be_visible()

    for i, lab in enumerate(LABS):
        card.get_by_role("button", name="Comenzar práctica").click()
        bar = page.locator(".practice-bar")
        expect(bar).to_be_visible()
        attempt = next(x for x in call("GET", "/attempts?status=en_progreso", token=st)
                       if x["assignment_id"] == practice["assignment"]["id"])
        expect(bar).to_contain_text(attempt["task_text"])
        if i == 0:  # una comprobación fallida: la cuenta el servidor
            page.locator(".logic-lab input.logic-expression-input").nth(0).fill("P ∧ ¬P")
            bar.get_by_role("button", name="Comprobar").click()
            expect(bar.locator(".error-message")).to_be_visible()
        fill(page, lab, ANSWERS[attempt["task_key"]])
        bar.get_by_role("button", name="Comprobar").click()
        expect(bar.locator(".success-message")).to_be_visible()
        bar.get_by_role("button", name="Enviar resultado").click()
        expect(bar).to_contain_text("Resultado calificado por el servidor: 10 / 10 puntos · aprobado")
        bar.get_by_role("button", name="Volver a mis prácticas").click()

    expect(card).to_contain_text("Completada")
    expect(card).to_contain_text("10.0/10")

    # Lo que el servidor guardó
    mine = [x for x in call("GET", f"/attempts?assignment_id={practice['assignment']['id']}", token=st)]
    assert len(mine) == 9 and all(x["score"] == 10 and x["result"]["checker"] == "server-v1" for x in mine)
    assert sum(x["errors"] for x in mine) == 1
    m = call("GET", f"/metrics/groups/{practice['group']['id']}", token=practice["teacher_token"])
    row = next(a for a in m["by_assignment"] if a["assignment_id"] == practice["assignment"]["id"])
    assert row["completion_pct"] == 100.0 and row["avg_score_pct"] == 100.0
    # los eventos del navegador llegaron en lote
    time.sleep(5)
    first = next(x for x in mine if x["errors"] == 1)  # el intento donde hubo una comprobación fallida
    ev = call("GET", f"/events?attempt_id={first['id']}", token=st)
    kinds = {e["event_type"] for e in ev}
    assert {"practica_inicio", "sesion_inicio", "error", "ejecucion", "envio", "practica_fin"} <= kinds


def test_login_errors_shown(page: Page):
    page.goto(WEB)
    page.get_by_placeholder("usuario@limd.edu.mx").fill("estudiante@limd.edu.mx")
    page.get_by_placeholder("Ingresa tu contraseña").fill("incorrecta-123")
    page.get_by_role("button", name="Iniciar sesión").click()
    expect(page.locator(".login-error")).to_contain_text("incorrectos")
