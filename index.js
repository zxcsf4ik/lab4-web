const express = require('express')
const cors = require('cors')
const fs = require('fs')
const path = require('path')

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.static(__dirname))

let devices = []

try {
    const data = fs.readFileSync('data.json')
    devices = JSON.parse(data)
} catch {
    devices = []
}

function saveData() {
    fs.writeFileSync('data.json', JSON.stringify(devices, null, 2))
}

app.post('/api/protection-devices', (req, res) => {
    const { name, protectionType, settings, status } = req.body

    if (!name || !protectionType) {
        return res.status(400).json({ error: "Missing fields" })
    }

    const newDevice = {
        id: Date.now(),
        name,
        protectionType,
        settings: settings || {},
        status: status || "armed",
        lastOperation: null,
        faultType: null,
        operationTime: null,
        eventLog: []
    }

    devices.push(newDevice)
    saveData()

    res.status(201).json(newDevice)
})

app.get('/api/protection-devices', (req, res) => {
    res.json(devices)
})

app.get('/api/protection-devices/:id', (req, res) => {
    const d = devices.find(x => x.id == req.params.id)
    if (!d) return res.status(404).json({ error: "Not found" })
    res.json(d)
})

app.get('/api/protection-devices/:id/events', (req, res) => {
    const d = devices.find(x => x.id == req.params.id)
    if (!d) return res.status(404).json({ error: "Not found" })
    res.json(d.eventLog)
})

app.post('/api/protection-devices/:id/test', (req, res) => {
    const d = devices.find(x => x.id == req.params.id)
    if (!d) return res.status(404).json({ error: "Not found" })

    const event = {
        time: new Date().toISOString(),
        type: "test",
        result: "ok"
    }

    d.eventLog.push(event)
    saveData()

    res.json(event)
})

app.put('/api/protection-devices/:id/settings', (req, res) => {
    const d = devices.find(x => x.id == req.params.id)
    if (!d) return res.status(404).json({ error: "Not found" })

    d.settings = req.body
    saveData()

    res.json(d.settings)
})

app.delete('/api/protection-devices/:id', (req, res) => {
    devices = devices.filter(x => x.id != req.params.id)
    saveData()

    res.json({ ok: true })
})

app.post('/api/protection-devices/:id/trigger', (req, res) => {
    const d = devices.find(x => x.id == req.params.id)
    if (!d) return res.status(404).json({ error: "Not found" })

    const faults = ["short", "overload", "ground"]
    const fault = faults[Math.floor(Math.random()*faults.length)]
    const time = Math.floor(Math.random()*100)

    d.status = "triggered"
    d.lastOperation = new Date().toISOString()
    d.faultType = fault
    d.operationTime = time

    const event = {
        time: d.lastOperation,
        type: "trigger",
        fault,
        operationTime: time
    }

    d.eventLog.push(event)
    saveData()

    res.json(event)
})

app.listen(3000, () => console.log("http://localhost:3000"))