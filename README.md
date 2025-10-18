# Discord Supreme Leader Bot

A Discord bot that monitors specific users and removes messages containing media, links, emojis, and profanity.

## Features

- Monitor specific users and delete their messages if they contain prohibited content
- Detect profanity in multiple languages with bypass prevention
- Block images, videos, GIFs, stickers, and media links
- Remove reactions from monitored users
- Add/remove monitored users via commands
- Permission system for server owner and "Dweller" role

## Commands

- `!adduser @user` - Add a user to monitoring list
- `!removeuser @user` - Remove a user from monitoring
- `!listusers` - Show all monitored users
- `!help` - Display command list

Only the server owner or users with "Dweller" role can use these commands.

## Installation

Requirements:

- Node.js v16.9.0 or higher
- Discord Bot Token

Steps:

1. Clone repository

```bash
git clone https://github.com/yourusername/discord-content-moderator.git
cd discord-content-moderator
```

2. Install dependencies

```bash
npm install discord.js leo-profanity dotenv
```

3. Create `.env` file

```
DISCORD_TOKEN=your_bot_token_here
```

4. Create `custom-badwords.json`

```json
["word1", "word2"]
```

5. Run the bot

```bash
node bot.js
```

## Configuration

Change command prefix in bot.js:

```javascript
const PREFIX = "!"; // Change this
```

Customize warning message:

```javascript
const notification = await message.channel.send(
  `${message.author}, watch what you're sending bitchass`
);
```

## Deployment

VPS with PM2:

```bash
npm install -g pm2
pm2 start bot.js
pm2 startup
pm2 save
```

Railway.app:

1. Push code to GitHub
2. Connect to Railway
3. Add DISCORD_TOKEN environment variable

Render.com:

1. Push code to GitHub
2. Create new Web Service
3. Add DISCORD_TOKEN environment variable
4. Set start command: `node bot.js`

## Files

```
bot.js                    # Main bot file
custom-badwords.json      # Custom profanity list
monitored-users.json      # Auto-generated user list
.env                      # Bot token (keep private)
```

Note: This is just made for fun, and for my personal discord server. If you wanna use this, you might want to change the `hasPermission()`, unless you're the owner.
