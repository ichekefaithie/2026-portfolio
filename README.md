# Imani Icheke — 2026 Portfolio

A static, responsive portfolio for product design, product engineering, website design and development, brand identity, graphic design and motion. The repository is shared as a reference for building media-rich portfolios and interactive case studies without a framework runtime.

**[View the portfolio](https://imaniofnations.vercel.app)** · [Report a site issue](https://github.com/ichekefaithie/2026-portfolio/issues) · [Contributing](CONTRIBUTING.md)

## Implementation

- Standalone HTML case studies with relative asset paths.
- CSS and JavaScript interactions, responsive navigation, image galleries and detailed artwork viewers.
- Multiple image sizes for previews and high-resolution artwork.
- Static deployment without installing dependencies or running a build.

## Run locally

```bash
git clone https://github.com/ichekefaithie/2026-portfolio.git
cd 2026-portfolio
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. The contact links open an email client. To deploy on Vercel, import the repository with the included `vercel.json`; the published directory is `dist/`.

## Case-study assets and source

The case studies showcase original and client-facing design work. Straw uses Figma screen exports in photographic device mockups; Pharmora, Greenplus and EatCheffie include artwork and campaign assets. Source scripts and provenance notes are in `tools/`. The `dist/` folder is the published site.

## Contributing

Technical corrections, accessibility improvements and suggestions about site performance are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). This is a personal portfolio, not a general-purpose portfolio template or shared client project.

## License and content rights

The [MIT License](LICENSE) applies only to original website implementation code owned by Imani Icheke. It does not grant rights to use the portfolio identity, name, biographical text, case-study narratives, client work, logos, brand assets, photography, videos, fonts or screenshots, including material embedded in code. Third-party materials retain their respective rights and licenses. Replace these with your own or properly licensed content if adapting the implementation.
