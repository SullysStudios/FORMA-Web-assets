# Lissome Motion Lab

[Live demo](https://forma-motion-lab-ka57.mawaiss564.chatgpt.site/) · [Library](https://forma-motion-lab-ka57.mawaiss564.chatgpt.site/library.html) · [Composer](https://forma-motion-lab-ka57.mawaiss564.chatgpt.site/composer.html) · [Page builder](https://forma-motion-lab-ka57.mawaiss564.chatgpt.site/builder.html)

This repository contains the editable website and the Lissome Motion MCP server. The static application lives directly in **dist/**. Keep that folder under version control. It contains the original JavaScript, HTML and CSS, as well as the generated template modules.

## Run locally

Install Node.js 20 or newer with npm. From a terminal, run

```sh
git clone https://github.com/SullysStudios/FORMA-Web-assets.git
cd FORMA-Web-assets
npm test
npm start
```

No package installation or API keys are needed for the app, local MCP or standard tests. Open http://127.0.0.1:4173/ in a modern browser. Use Ctrl+C to stop the server. For a different port set the PORT environment variable. The development server listens only on the local machine.

Try **Bold Launch → Start with this → Page**. Add an industry kit, turn on Brand sync and export HTML. In the Library, choose Phone Tilt and use Edit content to upload a screenshot. The Export code dialogue includes PNG posters. Page drafts and Composer projects use browser storage. Export editable JSON before changing devices or clearing browser data.

## Work with Claude

Open this checkout in Claude Code and start with [CLAUDE.md](CLAUDE.md). For a hosted GitHub integration, authorise only SullysStudios/FORMA-Web-assets in the integration's repository settings. GitHub access and MCP access are separate. The local MCP provides template tools and cannot push code.

To use the included stdio server, configure your MCP client to launch Node with an absolute path to mcp/scripts/local.mjs. Substitute your actual path. On Windows, forward slashes work in the JSON path, for example C:/Projects/FORMA-Web-assets/mcp/scripts/local.mjs.

```json
{
  "mcpServers": {
    "lissome": {
      "command": "node",
      "args": ["/absolute/path/to/FORMA-Web-assets/mcp/scripts/local.mjs"]
    }
  }
}
```

The server waits for newline-delimited JSON-RPC. It uses the checked-in catalogue and needs no hosted service. Restart your client after changing the snapshot.

## Build and maintenance

| Command | Purpose |
| --- | --- |
| npm test | Check the registry, materials, scenes, page references, MCP catalogue and all five export formats |
| npm run build | Rebuild template modules and registry, and write the template, scene and icon ZIPs to build/downloads/ (not tracked, published as release assets) with Node and Python 3 available as python |
| npm run sync:mcp | Refresh the MCP snapshot from trusted local dist files using ImageMagick convert and Node |
| cd mcp && bash scripts/build.sh && node scripts/validate-artifact.mjs | Assemble and validate the hosted Worker using Bash |

For rebuilding, use Linux, macOS or WSL with a writable temporary directory. Optional poster scripts also need @napi-rs/canvas, fontconfig and matching fonts. See [architecture](ARCHITECTURE.md) for rendering and packaging details. The included Inter font has its [own licence](dist/Inter-LICENSE.txt). Lissome's own terms are in [LICENSE](LICENSE), a draft pending legal review.

The public website and private server are independently deployed. Pushing to this repository alone does not publish them. Hosting project identifiers are retained for reference. No deployment credentials are included.

## Sharing and publishing

Use Library → Export code to copy a mix URL. It preserves visual and motion settings in the URL fragment. Text, link destinations, uploads and recorded paths are excluded. Link previews use the shared Lissome artwork.

React export provides a standalone component that requires React. Webflow export provides inline HTML for a Code Embed. For large projects use a hosted module if the editor rejects the embed. Video recording uses browser MediaRecorder with a silent 30 fps target and MP4 where supported, otherwise WebM. Keep the tab in the foreground.

The [legacy downloads](https://github.com/SullysStudios/FORMA-Web-assets/releases/tag/legacy-packs) are available to repository members. The published site serves the current packs.
