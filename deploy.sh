#!/bin/bash
# automated netlify deploy script (optional use with netlify-cli)
echo "Building for Production..."
npm run build

echo "You can deploy this instantly using Netlify CLI if you have it installed:"
echo "npx netlify deploy --prod --dir=dist"
echo ""
echo "Or, simply push this to GitHub, and Netlify will deploy it automatically."
