#!/usr/bin/env python3
"""Bespoke 32x32 technical SVG icon system for Infosec Briefing.

Generates an inline hidden <svg> symbol sprite and minimal <use> references:
- Zero external SVG requests
- Consistent 32x32 viewBox and 1.5 stroke weight
- Uses currentColor for theme integration
- Decorative icons carry aria-hidden="true" and focusable="false"
"""

ICON_SYMBOLS = {
    # Intelligence Desk: concentric radar + crosshair + sweep vector
    "desk": (
        '<circle cx="16" cy="16" r="11.5"/>'
        '<circle cx="16" cy="16" r="6.5" opacity=".55"/>'
        '<path d="M16 2.5v4M16 25.5v4M2.5 16h4M25.5 16h4"/>'
        '<path d="M16 16l6.8-6.8"/>'
        '<circle cx="16" cy="16" r="1.6" fill="currentColor" stroke="none"/>'
    ),
    # Latest Briefing: technical dossier with chamfered corner and structured lines
    "latest": (
        '<path d="M7 4.5h12.5L25 10v17.5H7z"/>'
        '<path d="M19.5 4.5V10H25"/>'
        '<path d="M10.5 14.5h11M10.5 18.5h11M10.5 22.5h7"/>'
        '<rect x="10.5" y="8.5" width="5.5" height="2.4" fill="currentColor" stroke="none" opacity=".8"/>'
    ),
    # 3D Threat Map: wireframe globe with meridians and equatorial arc
    "map3d": (
        '<circle cx="16" cy="16" r="11.5"/>'
        '<ellipse cx="16" cy="16" rx="5.5" ry="11.5"/>'
        '<path d="M4.8 16h22.4M6.6 10.5h18.8M6.6 21.5h18.8"/>'
        '<circle cx="21.5" cy="11.5" r="1.7" fill="currentColor" stroke="none"/>'
    ),
    # Impact: oscilloscope signal waveform with baseline ticks
    "impact": (
        '<path d="M3.5 16h4.5l2.6-7.5 3.6 14 3.4-10.5 2.4 4h8.5"/>'
        '<path d="M4.5 25.5h23" opacity=".4"/>'
        '<path d="M8 23.5v4M16 23.5v4M24 23.5v4" opacity=".5"/>'
    ),
    # Ultralight: low-bandwidth lightning & minimal signal pulse
    "ultralite": (
        '<path d="M17.5 4L8.5 17.2h6.8L13.8 28l9.7-13.6h-6.8z"/>'
        '<path d="M24.8 8.2a6.5 6.5 0 0 1 2.2 4.8" opacity=".6"/>'
    ),
    # Archive: stacked data storage containers with index latches
    "archive": (
        '<rect x="5" y="5.5" width="22" height="6" rx="1"/>'
        '<rect x="5" y="13" width="22" height="6" rx="1"/>'
        '<rect x="5" y="20.5" width="22" height="6" rx="1"/>'
        '<path d="M9 8.5h4M9 16h4M9 23.5h4M21 8.5h2M21 16h2M21 23.5h2"/>'
    ),
    # Research / Database: structured 3-tier database cylinder
    "research": (
        '<ellipse cx="16" cy="7.5" rx="9.5" ry="3.2"/>'
        '<path d="M6.5 7.5v17c0 1.8 4.3 3.2 9.5 3.2s9.5-1.4 9.5-3.2v-17"/>'
        '<path d="M6.5 13.2c0 1.8 4.3 3.2 9.5 3.2s9.5-1.4 9.5-3.2"/>'
        '<path d="M6.5 18.9c0 1.8 4.3 3.2 9.5 3.2s9.5-1.4 9.5-3.2"/>'
    ),
    # Language: technical meridian + bilingual switch brackets
    "language": (
        '<circle cx="16" cy="16" r="10.5"/>'
        '<path d="M5.5 16h21M16 5.5c3.2 3.1 3.2 17.9 0 21M16 5.5c-3.2 3.1-3.2 17.9 0 21"/>'
    ),
    # About: information terminal frame
    "about": (
        '<rect x="4.5" y="6" width="23" height="20" rx="1.5"/>'
        '<path d="M4.5 11h23"/>'
        '<path d="M16 15.5v6.5"/>'
        '<circle cx="16" cy="13.2" r="1" fill="currentColor" stroke="none"/>'
    ),
    # Profile: adaptive signal strength bars
    "profile": (
        '<path d="M6.5 24v-5M12.5 24v-9M18.5 24v-13M24.5 24V7"/>'
    ),
    # Authorized GitHub mark (24x24 geometry scaled into 32x32 viewBox)
    "github": (
        '<path fill="currentColor" stroke="none" transform="translate(4 4)" '
        'd="M12 .297C5.37.297 0 5.67 0 12.3c0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 '
        '0-.285-.01-1.04-.015-2.04-3.338.725-4.043-1.61-4.043-1.61-.546-1.387-1.333-1.756-1.333-1.756'
        '-1.09-.744.083-.729.083-.729 1.205.084 1.838 1.237 1.838 1.237 1.07 1.835 2.809 1.305 3.495.998'
        '.108-.776.418-1.305.762-1.605-2.665-.3-5.467-1.332-5.467-5.93 0-1.31.469-2.381 1.236-3.221'
        '-.124-.303-.536-1.524.117-3.176 0 0 1.008-.323 3.301 1.23a11.52 11.52 0 0 1 3.003-.404c1.018.005 '
        '2.042.138 3.003.404 2.291-1.553 3.297-1.23 3.297-1.23.655 1.652.243 2.873.12 3.176.77.84 '
        '1.235 1.911 1.235 3.22 0 4.61-2.807 5.627-5.479 5.924.43.372.823 1.103.823 2.222 0 1.606'
        '-.015 2.9-.015 3.293 0 .322.216.694.825.576C20.565 22.096 24 17.6 24 12.3c0-6.63-5.373-12.003-12-12.003z"/>'
    ),
    # Patch the Planet mark (preserved geometry scaled into 32x32)
    "patch": (
        '<g transform="translate(4 4)">'
        '<rect x="3" y="6.5" width="18" height="11" rx="3" transform="rotate(-40 12 12)"/>'
        '<path d="m9 8.5 4.5 5.4m-6-4.1 4.5 5.4" opacity=".45"/>'
        '<path d="m10.2 12.2 1.4 1.4 2.9-3.3"/>'
        '</g>'
    ),
    # Support / Sponsors mark
    "sponsor": (
        '<path d="M25.5 9.8a6 6 0 0 0-8.5 0L16 10.9l-1-1.1a6 6 0 0 0-8.5 8.5L16 27.5l9.5-9.2a6 6 0 0 0 0-8.5z"/>'
    ),
}


def render_sprite() -> str:
    """Return a single hidden inline SVG sprite containing all hub symbols."""
    symbols = "".join(
        f'<symbol id="ib-ico-{name}" viewBox="0 0 32 32" fill="none" stroke="currentColor" '
        f'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">{body}</symbol>'
        for name, body in ICON_SYMBOLS.items()
    )
    return f'<svg class="ib-icon-sprite" aria-hidden="true" focusable="false" hidden><defs>{symbols}</defs></svg>'


def icon_use(name: str, cls: str = "ib-icon") -> str:
    """Return a minimal accessible-hidden SVG <use> element."""
    return f'<svg class="{cls}" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><use href="#ib-ico-{name}"/></svg>'
