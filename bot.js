require("dotenv").config();
const { Client, GatewayIntentBits, Partials } = require("discord.js");
const LeoProfanity = require("leo-profanity");
const fs = require("fs");

const customWords = JSON.parse(
  fs.readFileSync("./custom-badwords.json", "utf-8")
);

// Configure leo-profanity with ALL languages
LeoProfanity.loadDictionary(); // English
LeoProfanity.loadDictionary("fr"); // French
LeoProfanity.loadDictionary("es"); // Spanish
LeoProfanity.loadDictionary("de"); // German
LeoProfanity.loadDictionary("ru"); // Russian
LeoProfanity.loadDictionary("zh"); // Chinese
LeoProfanity.loadDictionary("pt"); // Portuguese
LeoProfanity.loadDictionary("it"); // Italian
LeoProfanity.loadDictionary("pl"); // Polish
LeoProfanity.loadDictionary("cs"); // Czech
LeoProfanity.loadDictionary("hi"); // Hindi

customWords.forEach((word) => LeoProfanity.add(word.toLowerCase()));

const customWordSet = new Set(customWords.map((w) => w.toLowerCase()));

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [Partials.Message, Partials.Reaction, Partials.User],
});

let TARGET_USER_IDS = [];
const USER_FILE = "./monitored-users.json";

function loadUsers() {
  if (fs.existsSync(USER_FILE)) {
    TARGET_USER_IDS = JSON.parse(fs.readFileSync(USER_FILE, "utf-8"));
  } else {
    saveUsers();
  }
}

function saveUsers() {
  fs.writeFileSync(USER_FILE, JSON.stringify(TARGET_USER_IDS, null, 2));
}

loadUsers();

const PREFIX = "!";

function hasPermission(message) {
  if (message.guild.ownerId === message.author.id) return true;

  const hasDwellerRole = message.member.roles.cache.some(
    (role) => role.name.toLowerCase() === "dweller"
  );

  return hasDwellerRole;
}

client.once("ready", () => {
  console.log(`✅ Bot is online as ${client.user.tag}`);
  console.log(`👀 Monitoring ${TARGET_USER_IDS.length} user(s)`);
  console.log(
    `📚 Total words loaded: ${LeoProfanity.list().length + customWords.length}`
  );
  console.log(
    `🌍 Languages: English, Spanish, French, German, Russian, Chinese, Portuguese, Italian, Polish, Czech, Hindi, Filipino`
  );
  console.log(`⚙️  Command prefix: ${PREFIX}`);
});

function containsProfanity(text) {
  if (!text) return false;

  const lowerText = text.toLowerCase();

  if (LeoProfanity.check(text)) return true;

  const words = lowerText.match(/\w+/g) || [];
  if (words.some((word) => customWordSet.has(word))) return true;

  const normalized = lowerText
    .replace(/[0]/g, "o")
    .replace(/[1]/g, "i")
    .replace(/[3]/g, "e")
    .replace(/[4]/g, "a")
    .replace(/[5]/g, "s")
    .replace(/[7]/g, "t")
    .replace(/[8]/g, "b")
    .replace(/[@]/g, "a")
    .replace(/[\$]/g, "s")
    .replace(/[!]/g, "i")
    .replace(/[0]/g, "o");

  if (LeoProfanity.check(normalized)) return true;

  const noSpaces = lowerText.replace(/\s+/g, "");
  if (customWordSet.has(noSpaces)) return true;

  for (const badWord of customWordSet) {
    if (badWord.length > 4 && noSpaces.includes(badWord)) {
      return true;
    }
  }

  const noSpecial = lowerText.replace(/[^a-z0-9\s]/g, "");
  if (LeoProfanity.check(noSpecial)) return true;

  const asciiOnly = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  if (LeoProfanity.check(asciiOnly)) return true;

  return false;
}

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  // Command handling
  if (message.content.startsWith(PREFIX)) {
    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    // !adduser @mention or !adduser 123456789
    if (command === "adduser") {
      if (!hasPermission(message)) {
        return message.reply(
          "❌ You don't have permission to use this command!"
        );
      }

      let userId;
      if (message.mentions.users.size > 0) {
        userId = message.mentions.users.first().id;
      } else if (args[0]) {
        userId = args[0].replace(/[<@!>]/g, "");
      } else {
        return message.reply(
          "❌ Please mention a user or provide a user ID!\nUsage: `!adduser @user` or `!adduser 123456789`"
        );
      }

      if (TARGET_USER_IDS.includes(userId)) {
        return message.reply("⚠️ This user is already being monitored!");
      }

      TARGET_USER_IDS.push(userId);
      saveUsers();
      return message.reply(
        `✅ Added user <@${userId}> to monitoring list! (Total: ${TARGET_USER_IDS.length})`
      );
    }

    // !removeuser @mention or !removeuser 123456789
    if (command === "removeuser") {
      if (!hasPermission(message)) {
        return message.reply(
          "❌ You don't have permission to use this command!"
        );
      }

      let userId;
      if (message.mentions.users.size > 0) {
        userId = message.mentions.users.first().id;
      } else if (args[0]) {
        userId = args[0].replace(/[<@!>]/g, "");
      } else {
        return message.reply(
          "❌ Please mention a user or provide a user ID!\nUsage: `!removeuser @user` or `!removeuser 123456789`"
        );
      }

      const index = TARGET_USER_IDS.indexOf(userId);
      if (index === -1) {
        return message.reply("⚠️ This user is not being monitored!");
      }

      TARGET_USER_IDS.splice(index, 1);
      saveUsers();
      return message.reply(
        `✅ Removed user <@${userId}> from monitoring list! (Total: ${TARGET_USER_IDS.length})`
      );
    }

    // !listusers
    if (command === "listusers") {
      if (!hasPermission(message)) {
        return message.reply(
          "❌ You don't have permission to use this command!"
        );
      }

      if (TARGET_USER_IDS.length === 0) {
        return message.reply("📋 No users are currently being monitored.");
      }

      const userList = TARGET_USER_IDS.map((id) => `<@${id}>`).join("\n");
      return message.reply(
        `📋 **Monitored Users (${TARGET_USER_IDS.length}):**\n${userList}`
      );
    }

    // !help
    if (command === "help") {
      const helpMessage = `
📚 **Available Commands:**
\`${PREFIX}adduser @user\` - Add a user to monitoring
\`${PREFIX}removeuser @user\` - Remove a user from monitoring
\`${PREFIX}listusers\` - Show all monitored users
\`${PREFIX}help\` - Show this message

**Permissions:** Server owner or "Dweller" role
      `.trim();
      return message.reply(helpMessage);
    }
  }

  if (!TARGET_USER_IDS.includes(message.author.id)) return;

  await new Promise((resolve) => setTimeout(resolve, 500));

  const customEmojiRegex = /<a?:\w+:\d+>/g;
  const unicodeEmojiRegex =
    /(\p{Emoji_Presentation}|\p{Emoji}\uFE0F|\p{Extended_Pictographic})/gu;

  const hasProfanity = containsProfanity(message.content);

  const hasMedia =
    message.attachments.size > 0 ||
    message.embeds.length > 0 ||
    message.stickers.size > 0 ||
    hasProfanity ||
    /https?:\/\/.*(tenor\.com|giphy\.com|imgur\.com|youtube\.com|youtu\.be|twitter\.com|x\.com|tiktok\.com)/i.test(
      message.content
    ) ||
    /\.(gif|gifv|jpg|jpeg|png|webp|mp4|mov|avi|webm)(\?|$)/i.test(
      message.content
    ) ||
    customEmojiRegex.test(message.content) ||
    unicodeEmojiRegex.test(message.content);

  if (hasMedia) {
    try {
      await message.delete();

      const cleanedContent = LeoProfanity.clean(message.content, "***");
      console.log(
        `🗑️  Deleted message from ${message.author.tag} in #${message.channel.name}`
      );
      console.log(`📝 Content: "${cleanedContent}"`);

      const notification = await message.channel.send(
        `${message.author}, watch what you're sending bitchass`
      );

      setTimeout(() => notification.delete().catch(() => {}), 5000);
    } catch (error) {
      console.error("❌ Error deleting message:", error);
    }
  }
});

client.on("messageReactionAdd", async (reaction, user) => {
  try {
    if (reaction.partial) await reaction.fetch();
    if (user.partial) await user.fetch();

    if (!TARGET_USER_IDS.includes(user.id)) return;

    await reaction.users.remove(user.id);
    console.log(
      `🚫 Removed reaction from ${user.tag} in #${reaction.message.channel.name}`
    );

    const notification = await reaction.message.channel.send(`nah bro`);
    setTimeout(() => notification.delete().catch(() => {}), 5000);
  } catch (error) {
    console.error("❌ Error removing reaction:", error);
  }
});

client.on("error", (error) => {
  console.error("❌ Client error:", error);
});

process.on("unhandledRejection", (error) => {
  console.error("❌ Unhandled promise rejection:", error);
});

// Login
client.login(process.env.DISCORD_BOT_TOKEN);
