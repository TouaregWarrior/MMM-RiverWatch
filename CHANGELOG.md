# Changelog

This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [1.0.1] - 2026-12-14

### Changed

- Station reading times are hidden by default to give names more space. Set `showReadingTime: true` to restore them. The header clock and stale indicators are unchanged.

## [1.0.0] - 2026-12-14

### Added

- Initial release with nearby river gauges, hourly changes and local flood warnings for England.
- Location, river filters, width, colours, headings and refresh controls.
- Missing data, stale reading and feed outage indicators.
- Optional comparisons with each station’s typical range, cached for 24 hours.
- Compact station names that leave room for reading times.
- A green summary when the flood feed reports no active alerts or warnings.
- A setup guide for finding coordinates in Google Maps.
