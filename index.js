const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const fs = require('fs');

let products = [];
try {
    const data = fs.readFileSync('catalog.json', 'utf8');
    products = JSON.parse(data);
} catch (err) {
    console.log("Catalog loaded.");
}

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

client.on('qr', (qr) => {
    console.log('--- SCAN QR CODE ---');
    qrcode.generate(qr, { small: true });
    console.log('--- END QR CODE ---');
});

client.on('ready', () => {
    console.log('Bot is online! 🟢');
});

client.on('message', async (message) => {
    if (message.fromMe) return;
    
    const chatId = message.id.remote;
    const body = message.body.toLowerCase().trim();

    if (body === 'products' || body === 'catalog') {
        let msg = "🔥 *PREMIUM SERVICES* 🔥\n\n";
        products.forEach((p, i) => {
            msg += `*${i+1}. ${p.name}*\n💰 ${p.price}\n📝 ${p.description}\n\n`;
        });
        msg += "➡️ Reply with the *Number* to order!";
        await client.sendMessage(chatId, msg);
    }
    
    if (body === '1' || body === '2') {
        const product = products.find(p => p.id === body);
        if (product) {
            await client.sendMessage(chatId, `You selected: *${product.name}*\n💰 ${product.price}\n\n💳 *Reply 'PAY' to send link!*`);
        }
    }
});

client.initialize();
