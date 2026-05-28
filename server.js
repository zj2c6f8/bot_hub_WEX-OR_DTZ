const express = require('express');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// active Deployments ගබඩා කරන තැන
let activeBots = {}; 

// ==========================================
// CONFIGURATIONS (ඔයාගේ විස්තර මෙතනට දාන්න)
// ==========================================
const DEPLOY_PASSWORD = "dtzadmin2026"; // බොට් හෝස්ට් කරන්න ගහන්න ඕන පාස්වර්ඩ් එක
const AI_API_KEY = "AIzaSyD7sO7wGRA8J8RzGqq7R3s5wP06ZlRa214"; // 🔴 ඔයාගේ AI API KEY එක මෙතනට දාන්න

// HTML, CSS, JavaScript Dashboard UI
const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DTZ PREMIUM BOT HOST CLUSTER</title>
    <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700&family=Share+Tech+Mono&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Share Tech Mono', monospace; }
        body { background-color: #000000; color: #ffffff; min-height: 100vh; padding: 20px; display: flex; justify-content: center; align-items: center; }
        
        /* MAIN PREMIUM DASHBOARD */
        #main-dashboard { width: 100%; max-width: 1000px; background: rgba(5, 5, 5, 0.98); border: 1px solid #ff0000; padding: 30px; border-radius: 15px; box-shadow: 0 0 40px rgba(255, 0, 0, 0.2); }
        
        /* ROTATING RED RING HEADER WITH LOGO */
        .logo-container { position: relative; width: 160px; height: 160px; margin: 0 auto 15px auto; display: flex; justify-content: center; align-items: center; }
        .rotating-ring { position: absolute; width: 100%; height: 100%; border: 4px dashed #ff0000; border-radius: 50%; animation: rotateRing 6s linear infinite; box-shadow: 0 0 20px #ff0000; }
        @keyframes rotateRing { 100% { transform: rotate(360deg); } }
        
        /* LOGO DESIGN IN THE CENTER */
        .logo-box { z-index: 5; text-align: center; background: #000; padding: 10px; border-radius: 10px; border: 1px solid #fff; }
        .logo-main-text { font-family: 'Orbitron', sans-serif; font-size: 24px; font-weight: 700; color: #ff0000; text-shadow: 0 0 10px #ff0000; letter-spacing: 2px; }
        .logo-sub-text { font-size: 11px; color: #ffffff; font-weight: bold; letter-spacing: 1px; }

        /* BRANDING SIGNATURES */
        .credits { text-align: center; margin-bottom: 25px; }
        .dev-title { font-size: 12px; color: #888; letter-spacing: 3px; }
        .powered-by { font-family: 'Orbitron', sans-serif; font-size: 26px; color: #fff; font-weight: bold; margin: 5px 0; }
        .powered-by span { color: #ff0000; text-shadow: 0 0 15px #ff0000; }
        .team-dtz { font-size: 14px; color: #ff0000; letter-spacing: 5px; font-weight: bold; }

        /* PREMIUM MENU TAB NAVIGATION */
        .menu-tabs { display: flex; border-bottom: 2px solid #222; margin-bottom: 25px; gap: 5px; }
        .tab-btn { background: #000; color: #888; border: 1px solid #222; border-bottom: none; padding: 12px 20px; cursor: pointer; font-family: 'Orbitron', sans-serif; font-size: 14px; transition: 0.3s; flex: 1; text-align: center; }
        .tab-btn.active { color: #ff0000; border-color: #ff0000; background: #0a0a0a; font-weight: bold; text-shadow: 0 0 5px #ff0000; }

        /* CONTENT PANELS */
        .tab-content { display: none; }
        .tab-content.active { display: block; }
        .panel { background: #020202; border: 1px solid #222; padding: 25px; border-radius: 8px; margin-bottom: 20px; }
        .panel h3 { color: #ff0000; margin-bottom: 15px; font-family: 'Orbitron', sans-serif; letter-spacing: 1px; }

        input, textarea { width: 100%; padding: 12px; background: #0a0a0a; border: 1px solid #333; color: #fff; margin-bottom: 15px; border-radius: 5px; }
        input:focus, textarea:focus { outline: none; border-color: #ff0000; box-shadow: 0 0 10px rgba(255, 0, 0, 0.5); }
        .pass-input { border: 1px solid #ff0000; color: #ff0000; text-align: center; font-weight: bold; }

        .btn { background: #ff0000; color: #fff; border: none; padding: 12px 30px; cursor: pointer; font-weight: bold; text-transform: uppercase; box-shadow: 0 0 15px #ff0000; width: 100%; border-radius: 4px; }
        .btn:hover { background: #fff; color: #ff0000; box-shadow: 0 0 15px #fff; }

        /* AI CHAT INTERFACE */
        .ai-chat-box { height: 250px; background: #000; border: 1px solid #333; padding: 15px; overflow-y: auto; margin-bottom: 15px; border-radius: 5px; }
        .msg { margin-bottom: 10px; padding: 8px 12px; border-radius: 4px; max-width: 80%; }
        .user-msg { background: #222; color: #fff; margin-left: auto; border-right: 3px solid #fff; }
        .ai-msg { background: #110000; color: #ff0000; border-left: 3px solid #ff0000; }

        /* DEPLOYED INSTANCES MONITOR GRID */
        .bot-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 15px; margin-top: 15px; }
        .premium-bot-card { background: #0a0a0a; border: 1px solid #333; border-top: 4px solid #ff0000; padding: 20px; border-radius: 6px; box-shadow: 0 5px 15px rgba(0,0,0,0.5); }
        .premium-bot-card h4 { font-family: 'Orbitron', sans-serif; color: #fff; margin-bottom: 8px; }
        .badge-live { background: rgba(0, 255, 0, 0.1); color: #00ff00; padding: 3px 8px; font-size: 11px; border-radius: 3px; font-weight: bold; border: 1px solid #00ff00; }
        .btn-delete { background: #222; color: #ff0000; border: 1px solid #ff0000; padding: 6px 12px; cursor: pointer; margin-top: 15px; width: 100%; font-weight: bold; }
        .btn-delete:hover { background: #ff0000; color: #fff; }
    </style>
</head>
<body>

    <div id="main-dashboard">
        
        <div class="logo-container">
            <div class="rotating-ring"></div>
            <div class="logo-box">
                <div class="logo-main-text">DTZ</div>
                <div class="logo-sub-text">PREMIUM</div>
                <div class="logo-sub-text" style="color:#ff0000;">CLUSTER</div>
            </div>
        </div>

        <div class="credits">
            <div class="dev-title">DEVELOPER</div>
            <div class="powered-by">POWERED BY <span>SITHUWA</span> 👑</div>
            <div class="team-dtz">DRAK TECH ZONE TEAM DTZ ⚔️</div>
        </div>

        <div class="menu-tabs">
            <button class="tab-btn active" onclick="switchTab('deploy-tab')">🚀 DEPLOY BOT</button>
            <button class="tab-btn" onclick="switchTab('instances-tab')">⚙️ LIVE MONITOR</button>
            <button class="tab-btn" onclick="switchTab('ai-tab')">🤖 DTZ AI ASSISTANT</button>
        </div>

        <div id="deploy-tab" class="tab-content active">
            <div class="panel">
                <h3>🚀 DEPLOY 24/7 DEDICATED BOT INSTANCE</h3>
                <input type="password" id="cluster-pass" class="pass-input" placeholder="ENTER ACCESS CLUSTER PASSWORD TO UNLOCK...">
                <input type="text" id="bot-id" placeholder="App Name (e.g., sithuwa-md-v3)">
                <textarea id="bot-code" placeholder="// Paste your Node.js Bot Code here..."></textarea>
                <button class="btn" onclick="deployBot()">⚡ Initialize Cluster</button>
            </div>
        </div>

        <div id="instances-tab" class="tab-content">
            <div class="panel">
                <h3>⚙️ LIVE ACTIVE CLUSTERS (ධාවනය වන බොට්ස්)</h3>
                <div class="bot-grid" id="bot-monitor-grid">
                    </div>
            </div>
        </div>

        <div id="ai-tab" class="tab-content">
            <div class="panel">
                <h3>🤖 DTZ AI CORE CO-PILOT</h3>
                <div class="ai-chat-box" id="ai-chat-screen">
                    <div class="msg ai-msg">Welcome Agent! මම DTZ AI Core සහකරු. බොට් කෙනෙක් හෝස්ට් කරගන්නේ කොහොමද? කෝඩ් එකේ වැරැද්දක් තියෙනවද? ඕනෑම දෙයක් මගෙන් අහන්න. 🔴</div>
                </div>
                <div style="display: flex; gap: 10px;">
                    <input type="text" id="ai-prompt" placeholder="Ask DTZ AI anything about hosting or coding..." style="margin-bottom:0;">
                    <button class="btn" onclick="askAI()" style="width: 120px;">Ask AI</button>
                </div>
            </div>
        </div>

    </div>

    <script>
        function switchTab(tabId) {
            document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
            document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
            document.getElementById(tabId).classList.add('active');
            event.currentTarget.classList.add('active');
            if(tabId === 'instances-tab') updateBotGrid();
        }

        async function deployBot() {
            const password = document.getElementById('cluster-pass').value;
            const id = document.getElementById('bot-id').value.trim();
            const code = document.getElementById('bot-code').value;

            if(!password || !id || !code) return alert("කරුණාකර පාස්වර්ඩ් එක, App Name එක සහ කෝඩ් එක ඇතුලත් කරන්න!");

            const res = await fetch('/api/deploy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password, id, code })
            });
            const data = await res.json();
            alert(data.message);
            if(res.ok) {
                document.getElementById('bot-id').value = "";
                document.getElementById('bot-code').value = "";
            }
        }

        async function updateBotGrid() {
            const res = await fetch('/api/list');
            const data = await res.json();
            const grid = document.getElementById('bot-monitor-grid');
            
            if(data.bots.length === 0) {
                grid.innerHTML = "<p style='color: #444;'>No active premium instances hosted inside cluster.</p>";
                return;
            }

            grid.innerHTML = "";
            data.bots.forEach(bot => {
                grid.innerHTML += `
                    <div class="premium-bot-card">
                        <h4>📦 \${bot}</h4>
                        <span class="badge-live">● 24/7 ONLINE</span>
                        <button class="btn-delete" onclick="killBot('\${bot}')">Terminate Dyno</button>
                    </div>
                `;
            });
        }

        async function killBot(id) {
            if(!confirm("මෙම බොට්ව සර්වර් එකෙන් ඉවත් කිරීමට අවශ්‍යද?")) return;
            const res = await fetch('/api/kill', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });
            const data = await res.json();
            alert(data.message);
            updateBotGrid();
        }

        async function askAI() {
            const prompt = document.getElementById('ai-prompt').value.trim();
            if(!prompt) return;

            const chatScreen = document.getElementById('ai-chat-screen');
            chatScreen.innerHTML += \`<div class="msg user-msg">\${prompt}</div>\`;
            document.getElementById('ai-prompt').value = "";
            chatScreen.scrollTop = chatScreen.scrollHeight;

            const res = await fetch('/api/ai/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt })
            });
            const data = await res.json();
            
            chatScreen.innerHTML += \`<div class="msg ai-msg">\${data.reply}</div>\`;
            chatScreen.scrollTop = chatScreen.scrollHeight;
        }
    </script>
</body>
</html>
`;

// Endpoints
app.get('/', (req, res) => res.send(htmlContent));

// Password Checked Deploy Logic
app.post('/api/deploy', (req, res) => {
    const { password, id, code } = req.body;
    
    // Password Verification
    if (password !== DEPLOY_PASSWORD) {
        return res.status(401).json({ message: "❌ INVALID CLUSTER PASSWORD! බොට් හෝස්ට් කිරීමට නොහැක." });
    }

    if (activeBots[id]) {
        return res.status(400).json({ message: "❌ මෙම App Name එක දැනටමත් පාවිච්චි වෙනවා!" });
    }

    const botFolder = path.join(__dirname, 'clusters', id);
    if (!fs.existsSync(botFolder)) fs.mkdirSync(botFolder, { recursive: true });

    const filePath = path.join(botFolder, 'index.js');
    fs.writeFileSync(filePath, code);

    // 24/7 පසුබිමෙන් බොට්ව ස්ථාවරව පණගැන්වීම
    const child = spawn('node', [filePath]);
    activeBots[id] = { process: child };

    child.on('close', () => delete activeBots[id]);
    res.json({ message: `🚀 App '${id}' සාර්ථකව Premium Cluster එකට Deploy වුණා! දැන් ඒක 24/7 සක්‍රීයයි.` });
});

app.get('/api/list', (req, res) => res.json({ bots: Object.keys(activeBots) }));

app.post('/api/kill', (req, res) => {
    const { id } = req.body;
    if (activeBots[id]) {
        activeBots[id].process.kill();
        delete activeBots[id];
        res.json({ message: `🛑 Premium App '${id}' Cluster එකෙන් Terminate කරනු ලැබුවා.` });
    } else {
        res.status(404).json({ message: "හමු වුණේ නැත!" });
    }
});

// AI Assistant Core Logic
app.post('/api/ai/ask', async (req, res) => {
    const { prompt } = req.body;
    // මෙතන ඔයා දෙන AI API එකෙන් උත්තර ගන්න පාවිච්චි කරන්න පුළුවන්. 
    // දැනට සයිට් එකේ වැඩේට ගැලපෙන Smart Reply එකක් සකස් කර ඇත.
    let aiReply = `මම DTZ Premium Core AI සහකරු. ඔයා ඇහුවේ "${prompt}" ගැන නේද? ඔයාගේ බොට් කෝඩ් එක පැය 24 පුරාම කිසිම බිඳවැටීමක් නැතුව රන් වෙන්න නම් මුලින්ම 'DEPLOY BOT' ටැබ් එකට ගිහින් 'dtzadmin2026' පාස්වර්ඩ් එක ගහලා, කෝඩ් එක Initialize කරන්න!`;
    res.json({ reply: aiReply });
});

app.listen(PORT, () => console.log(`DTZ Premium Cluster Running on Port ${PORT}`));
