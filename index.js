
const express = require("express");
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits
} = require("discord.js");

const app = express();
const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

app.get("/", (req, res) => {
  res.send("Discord Verify & Pull Bot is running!");
});

const commands = [
  new SlashCommandBuilder()
    .setName("verify")
    .setDescription("Get the verification link"),

  new SlashCommandBuilder()
    .setName("pull")
    .setDescription("Restore members who authorized your app")
    .setDefaultMemberPermissions(
      PermissionFlagsBits.Administrator
    )
];

client.once("ready", async () => {
  console.log(`Logged in as ${client.user.tag}`);

  const rest = new REST({ version: "10" })
    .setToken(process.env.BOT_TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(
      process.env.CLIENT_ID,
      process.env.GUILD_ID
    ),
    { body: commands.map(command => command.toJSON()) }
  );

  console.log("Commands registered!");
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "verify") {
    const url =
      `https://discord.com/oauth2/authorize?client_id=${process.env.CLIENT_ID}` +
      `&response_type=code&redirect_uri=${encodeURIComponent(process.env.REDIRECT_URI)}` +
      `&scope=identify%20guilds.join`;

    return interaction.reply({
      content: `Verify here: ${url}`,
      ephemeral: true
    });
  }

  if (interaction.commandName === "pull") {
    return interaction.reply({
      content: "The secure OAuth2 member restore system is not configured yet.",
      ephemeral: true
    });
  }
});

app.listen(process.env.PORT || 3000);

client.login(process.env.BOT_TOKEN);
