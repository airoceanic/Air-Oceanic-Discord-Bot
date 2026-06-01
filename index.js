require('dotenv').config();

const {
    Client,
    GatewayIntentBits,
    SlashCommandBuilder,
    REST,
    Routes,
    EmbedBuilder
} = require('discord.js');

const axios = require('axios');

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

// Slash Commands
const commands = [
    new SlashCommandBuilder()
        .setName('metar')
        .setDescription('Get the latest METAR for an airport')
        .addStringOption(option =>
            option
                .setName('icao')
                .setDescription('Airport ICAO (e.g. YBCS)')
                .setRequired(true)
        )
].map(command => command.toJSON());

// Register Commands
(async () => {
    const rest = new REST({ version: '10' })
        .setToken(process.env.DISCORD_TOKEN);

    try {
        console.log('Registering slash commands...');

        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID),
            { body: commands }
        );

        console.log('Slash commands registered.');
    } catch (err) {
        console.error(err);
    }
})();

client.once('ready', () => {
    console.log(`Logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === 'metar') {
        const icao = interaction.options
            .getString('icao')
            .toUpperCase();

        try {
            const { data } = await axios.get(
                `https://metar.vatsim.net/${icao}`
            );

            const embed = new EmbedBuilder()
                .setTitle(`${icao} METAR`)
                .setDescription(`\`\`\`\n${data.trim()}\n\`\`\``)
                .setTimestamp();

            await interaction.reply({
                embeds: [embed]
            });

        } catch (error) {
            await interaction.reply({
                content: `❌ Unable to retrieve METAR for ${icao}`,
                ephemeral: true
            });
        }
    }
});

client.login(process.env.DISCORD_TOKEN);