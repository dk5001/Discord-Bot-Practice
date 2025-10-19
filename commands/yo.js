import { SlashCommandBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('yo')
    .setDescription('Replies with whats good'),
  async execute(interaction) {
    const words = ['yo', 'whats good', 'ma goat'];
    const choice = words[Math.floor(Math.random() * words.length)];   // pick a random word and send it
    await interaction.reply(choice);
  }
};
