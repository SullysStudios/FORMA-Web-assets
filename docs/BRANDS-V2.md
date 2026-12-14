# Brand Templates 2.0

Open brands.html on the local server. Each preview has a link to the main interaction and an Intro link. Open site gives the full size page. Use this saves a standalone HTML file with its own renderer, styles and interaction code.

| Template | Try this | Expected result |
| --- | --- | --- |
| Cinderfig | Choose the squash, Friday, 20:30 and four seats | The draft contains the dish, night, sitting and party size. |
| Repflint | Filter by intermediate, pick Saturday, then change to beginner | A valid visible beginner session replaces the hidden selection. |
| Relayfern | Acknowledge all tasks, then untick one | The board goes from ready to one outstanding. The sample tasks stay out of the email. |
| Odd Pleat | Open the Slipcase project and press Escape | The same project trigger regains focus. |
| Little Orbitry | Choose Sat 9 and Full moon | The moon diagram, activity and draft reflect the choice. |
| Reed Mews | Select Two bed and Weekend | The room diagram, 72 m² area, £1,450 monthly rent and viewing request agree. |
| Velvet Chalk | Choose an evening wash and shape and a quiet appointment | The enquiry includes the preference and 75 minute duration. |
| Phase Quay | Choose two group tickets | The ticket shows eight guests, £128 and last entry at 22:30. |

## Editing a template

Change the brand records and matching journeys in scripts/brand-sites.cjs, then run node scripts/brand-sites.cjs. This generates the eight HTML documents and index. Shared styling is in dist/brands/site.css. Each journey embeds just its own update function. Keep runtime handlers independent of the generator. They must work when the downloaded file opens offline.

Edit the fictional claims, sample availability, prices, reviews and .invalid email addresses before using a template for a real business. The only enquiry action prepares a mailto link. No inventory, scheduling, payment or delivery service is attached. The moon activity is illustrative and does not predict the sky on a particular date. Property drawings illustrate room areas and are not construction plans.

## Verification

Run scripts/brands-test.cjs using the browser environment from the workflow. It checks each journey at 320, 390 and 1440 pixels and replays it against downloaded files at 390. Use scripts/catalogue-visual.cjs to compare the reviewed screenshots. Physical phones, manual screen reader sessions and external services are outside this automated check.
