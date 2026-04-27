const API = "http://localhost:3000/api/protection-devices"

async function load() {
    const res = await fetch(API)
    const data = await res.json()

    const list = document.getElementById('list')
    list.innerHTML = ""

    data.forEach(d => {
        const el = document.createElement('div')
        el.className = "card"

        el.innerHTML = `
            <h3>${d.name}</h3>
            <p>Type: ${d.protectionType}</p>
            <p>Status: ${d.status}</p>
            <button onclick="test(${d.id})">Test</button>
            <button onclick="trigger(${d.id})">Trigger</button>
            <button onclick="del(${d.id})">Delete</button>
        `

        list.appendChild(el)
    })
}

async function add() {
    const name = document.getElementById('name').value
    const type = document.getElementById('type').value

    await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name,
            protectionType: type,
            settings: {},
            status: "armed"
        })
    })

    load()
}

async function test(id) {
    await fetch(`${API}/${id}/test`, { method: "POST" })
    load()
}

async function trigger(id) {
    await fetch(`${API}/${id}/trigger`, { method: "POST" })
    load()
}

async function del(id) {
    await fetch(`${API}/${id}`, { method: "DELETE" })
    load()
}

load()