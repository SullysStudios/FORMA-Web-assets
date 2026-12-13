# Forma Motion MCP

The private Worker and downloadable Node stdio server share worker/core.js and the same catalogue snapshot. Neither needs runtime packages or API keys. Read-only tools run in memory. They do not write to Forma or client projects.

## Development

Run bash scripts/build.sh, node scripts/validate-artifact.mjs and node scripts/test.mjs. Use Node 20 or newer. Generated worker/index.js contains the portable file and private connection page. Edit the source files under worker and rebuild.

## Refreshing the catalogue

Run node scripts/sync.mjs /path/to/trusted/forma/dist with ImageMagick installed. It reads the original project files, executes the trusted presets definitions locally, verifies that the export runtimes agree, then embeds the two renderer bodies and 118 thumbnails. Run the tests before publishing. Update count assertions and UI copy if the catalogue grows.

## Local connection

Save /forma-mcp.mjs in a stable path. Start it through an MCP client with command node and the absolute path as the only argument. It reads newline-delimited JSON-RPC from standard input. The local snapshot needs no server access. Re-download after updates.

## Outputs

Use search_templates and get_template for discovery. preview_template returns the stock JPEG. mix_template returns Forma v2 JSON. generate_variations respects locked settings. For export_component, concatenate source from parts 1 through parts without separators. React output needs the companion module in the same directory. Keep essential headings and links in accessible HTML.
