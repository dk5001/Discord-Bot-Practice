import { Client, Collection, Events, GatewayIntentBits } from 'discord.js';
import { config } from 'dotenv';
import { readdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// ESM module, emulate __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

config();

// Add message-related intents so the bot can read message content and react
const client = new Client({ intents: [
  GatewayIntentBits.Guilds,
  GatewayIntentBits.GuildMessages,
  GatewayIntentBits.MessageContent,
] });

// Prepare a collection for command modules
client.commands = new Collection();

// Dynamically import each command in ./commands (ES6)
const commandFiles = readdirSync(path.join(__dirname, 'commands')).filter(file => file.endsWith('.js'));
for (const file of commandFiles) {
  const filePath = path.join(__dirname, 'commands', file);
  const command = (await import(`file://${filePath}`)).default;
  client.commands.set(command.data.name, command);
}

client.once(Events.ClientReady, readyDiscord);

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) return;
  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(error);
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ content: 'There was an error executing this command!', ephemeral: true });
    } else {
      await interaction.reply({ content: 'There was an error executing this command!', ephemeral: true });
    }
  }
});

// Message listener: reply with one of the three phrases if the message is exactly "fl4me",
// otherwise reply with "get out". Note: this will respond to every non-bot message in guilds
// (literal behavior per request). If you'd like it limited to DMs or mentions, tell me and
// I can narrow the trigger.
client.on(Events.MessageCreate, async message => {
  try {
    if (message.author?.bot) return;
    const content = (message.content || '').trim();
    if (!content) return;

    // only respond in the configured channel
    const allowedChannel = process.env.YO_CHANNEL_ID; // set this in your .env
    if (allowedChannel && message.channel.id !== allowedChannel) return;

    if (content.toLowerCase() === 'fl4me') {
      const yoCommand = client.commands.get('yo');
      // prefer the message-specific handler if present
      if (yoCommand && typeof yoCommand.messageExecute === 'function') {
        await yoCommand.messageExecute(message);
      } else {
        // fallback: simple inline reply if yo command didn't export messageExecute
        const words = ['yo', "what's good", 'ma goat'];
        const choice = words[Math.floor(Math.random() * words.length)];
        await message.reply(choice);
      }
    } else {
      await message.reply('get out');
    }
  } catch (err) {
    console.error('Error in message handler:', err);
  }
});

client.login(process.env.DISCORD_BOT_TOKEN);

function readyDiscord() {
  console.log('💖');
}
