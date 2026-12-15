# MMM-RiverWatch

A [MagicMirrorÂ²](https://magicmirror.builders/) module by TouaregWarrior showing nearby river levels and flood warnings in England.

## Example

![screenshot](MMM-RiverWatch.png)

Doncaster layout with illustrative readings and alert status.

## Features

- Finds nearby stage gauges in distance order. You can show the reading time beside each station name.
- Compares each fresh reading with its own typical range.
- Shows rising, steady and falling levels with the change in centimetres.
- Lists active flood alerts and warnings for the search area, most severe first.

## Requirements

MagicMirrorÂ² on a system with Node.js 18 or newer (follow your MagicMirror releaseâ€™s minimum version). Internet access to environment.data.gov.uk is required. No API key or additional npm packages needed.

## Installation

Extract the ZIP into `~/MagicMirror/modules/`. Check that the resulting path is `~/MagicMirror/modules/MMM-RiverWatch/MMM-RiverWatch.js`.

To install from GitHub, run the following commands.

```sh
cd ~/MagicMirror/modules
git clone https://github.com/TouaregWarrior/MMM-RiverWatch.git
```

Add the configuration below and restart MagicMirror.

## Updating

For ZIP installations, replace the MMM-RiverWatch folder with the extracted folder. For Git installations run

```sh
cd ~/MagicMirror/modules/MMM-RiverWatch
git pull
```

Restart MagicMirror. If your PM2 process is named MagicMirror, use `pm2 restart MagicMirror`.

## Configuration

Add this entry to the existing modules array in config/config.js.

```js
modules: [
  {
    module: "MMM-RiverWatch",
    position: "top_right",
    header: "River Watch",
    config: {}
  }
]
```

### Finding your coordinates

RiverWatch searches within 15 km of Doncaster by default. To monitor another area in England, choose a point at the centre of the area you want to cover. A nearby town centre works well if you prefer to keep your home address private.

1. Open [Google Maps](https://www.google.com/maps) on a computer and search for your town or postcode.
2. Right-click the point you want to use. Click the pair of numbers at the top of the menu to copy them.
3. Paste the numbers into a text editor. The first number is `latitude` and the second is `longitude`. Keep any minus signs. For example, locations west of Greenwich have a negative longitude.
4. Replace `config: {}` in the example above with the block below, using your own numbers. Save `config/config.js` and restart MagicMirror.

For example, if Google Maps gives you `53.5228, -1.1285`, enter the values like this.

```js
config: {
  latitude: 53.5228,
  longitude: -1.1285,
  radius: 15
},
```

The radius is in kilometres and applies to both gauges and flood warnings. If no gauges appear, try increasing it. Leave `riverNames` empty or omit it to include all eligible rivers nearby.

### Full example for the River Don only

```js
{
  module: "MMM-RiverWatch",
  position: "top_right",
  header: "River Don",
  config: {
    latitude: 53.5228,
    longitude: -1.1285,
    radius: 15,
    maxStations: 4,
    riverNames: ["River Don"],
    includeCanalsAndDrains: false,
    updateInterval: 900000,
    width: "350px",
    showColumnHeaders: true,
    showUpdateTime: true,
    showReadingTime: false,
    showTypicalRange: true,
    useColors: true
  }
},
```

## Configuration Options

| Option | Default | Description |
| --- | --- | --- |
| position | Required | MagicMirror region outside config. |
| header | River Watch | Title outside config. Set this to enable the header in MagicMirror. |
| latitude | 53.5228 | Search centre in decimal degrees, âˆ’90 to 90. |
| longitude | -1.1285 | Decimal degrees, âˆ’180 to 180. West is negative. |
| radius | 15 | Search radius in km, 1â€“100. |
| maxStations | 4 | Maximum gauges, integer from 1 to 10. |
| riverNames | [] | Exact EA names, case sensitive. Empty includes all eligible rivers. |
| includeCanalsAndDrains | false | Allow names containing the word Canal or Drain. |
| updateInterval | 900000 | Milliseconds between checks, limited to 300000â€“3600000. |
| width | "350px" | CSS width. |
| showColumnHeaders | true | Display column labels. |
| showUpdateTime | true | Append check time in brackets to the header. |
| showReadingTime | false | Show each gaugeâ€™s reading time beside its name. The header time and stale indicators work independently. |
| showTypicalRange | true | Display Below, Typical or Above under each fresh level. Unknown means the range is unavailable. |
| useColors | true | Highlight changes and warnings. |

Station ranges are cached for 24 hours. Both endpoints count as typical. These labels describe historical levels, not flood risk. Hover over the level for the range or a shortened name for the full station name. A green footer means the latest successful check returned no active warnings or alerts.

Times use the mirrorâ€™s local clock. Levels are metres relative to each gaugeâ€™s reference point. They do not show water depth. Change compares the newest reading with one 60â€“75 minutes earlier. A dash means there is no suitable comparison. Readings at least three hours old show Stale. A failed check can still update the header time.

Warnings cover the whole search area independently of river filters. The API may approximate this area with a bounding box. Data can be delayed or incomplete. For safety decisions use the [official flood service](https://check-for-flooding.service.gov.uk/).

This uses Environment Agency flood and river level data from the [real-time data API (Beta)](https://environment.data.gov.uk/flood-monitoring/doc/reference) under the [Open Government Licence](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).

## Notifications

No public notifications. RW_GET and RW_REPORT are internal socket messages.

## Development

Run `npm test` inside the module folder. Offline tests cover station filtering, hourly changes, warning priority, missing data, feed failures and invalid settings.

## Support

If you find this module useful, please consider buying me a coffee to support its continued development.

All my MagicMirror modules are developed and maintained in my spare time.

If you find this module useful and would like to support its development, you can buy me a coffee.

[![Buy Me a Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://buymeacoffee.com/touaregwarrior)

For bug reports and suggestions, use [GitHub Issues](https://github.com/TouaregWarrior/MMM-Sunsynk/issues).

## License

[MIT](LICENSE.md). Based on the MMM-Template by Dennis Rosenbaum.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).
