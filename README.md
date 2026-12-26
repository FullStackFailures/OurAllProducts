<div align="center">
  <img src="assets/logo.png" alt="The Fullstack Failures logo" width="88">
  <h1>The Fullstack Failures · Our Products</h1>
  <p><strong>Useful stuff. Weird experiments. All made by us.</strong></p>
  <p>
    <a href="https://fullstackfailures.github.io/OurAllProducts/">Visit the live website</a>
    ·
    <a href="https://github.com/FullStackFailures">GitHub</a>
    ·
    <a href="https://instagram.com/the.fullstack.failures">Instagram</a>
  </p>
</div>

---

## About

**Our Products** is the public catalogue of projects built by **The Fullstack Failures**. It brings our websites, Android apps, experiments, and community projects together in one place.

Use the website to browse the collection, search for a project, and filter products by category. Selecting a card opens its own shareable detail page with a full description, product information, optional screenshots, and a clear action button.

## Our products - visit **[OurAllProducts](https://fullstackfailures.github.io/OurAllProducts/)**

There are currently **six projects** in the catalogue:

| Product | Description | Platform / category | Details |
|---|---|---|---|
| **StreamVerseOG** | A Telegram entertainment community for movies, series, anime, and more. | Telegram | [Visit the group](https://t.me/+gM8qYrBxoVs0NTA1) · New |
| **PocketBeam** | Private, cross-platform local-network file transfer with resumable uploads, QR pairing, and a host-side library. | Tool | v3.2.2 · Free · [Open Repo](https://github.com/FullStackFailures/PocketBeam) |
| **ProblemsHub** | A community where people share problems, vote “Me too”, and discuss possible solutions. | Website | Free · [Visit ProblemsHub](https://problemshub.vercel.app/) |
| **Sus Among-Us** | A community-powered suspicious-activity reporting app for Mumbai-area railway stations. | Android | v1.0 · 66 MB · Free · [View release](https://github.com/FullStackFailures/OurAllProducts/releases/tag/v1.0.0) |
| **Frame Widget** | Bring a personal photo touch to your Android home screen with a photo widget. | Android | v6.0 · 105 KB · Free · [View release](https://github.com/FullStackFailures/OurAllProducts/releases/tag/FrameWidget_v6.0.0) |
| **Ransomware** | A controlled ransomware-style lock-screen simulation for cybersecurity demonstrations. | Windows demo | v1.0 · 1.82 KB · Free · [View release](https://github.com/FullStackFailures/OurAllProducts/releases/tag/ransomware.v1.0.0) |

Product information is maintained in the catalogue data. Versions, sizes, prices, and labels may change as projects are updated.

> **Safety note:** Ransomware is a demonstration project, not a tool to use on everyday files or devices. Only inspect or test security demonstrations in an isolated, disposable environment.

## Support the builders

The standalone **[Buy us a Vadapav 😋](https://fullstackfailures.github.io/OurAllProducts/buyusavadapav.html)** page lets visitors support the people behind these projects using direct UPI links, preset contributions, a QR code, and UPI ID copying. It is a static page; payments are handled by the visitor's chosen UPI app and no payment credentials or transaction records are stored by this repository.

## Explore the website

**[Open Our Products](https://fullstackfailures.github.io/OurAllProducts/)**

The catalogue website provides:

- Product cards that open a dedicated, shareable detail page for each product.
- Full product descriptions, highlights, icons, category, version, size, and price information where available.
- Optional screenshot galleries displayed below the product summary; products without images simply hide the gallery.
- A product-specific CTA that opens its website, Telegram invite, release page, or other configured destination.
- Search across product names, descriptions, and tags.
- Category filters generated from the product catalogue.
- Custom per-product badges such as “Just Launched”, “Latest”, “Updated”, or “Viral”; leave a badge empty to hide it.
- Direct links to websites, Telegram, and project release pages.

The website is free to browse and does not require a GitHub account.

## Technology

| Area | Implementation |
|---|---|
| Frontend | HTML, CSS, and vanilla JavaScript |
| Product catalogue | JSON files in the **data/** directory |
| Hosting | GitHub Pages |
| Deployment | GitHub Actions |
| Build step | No build step required |

The page loads its site settings and product catalogue from JSON at runtime.

---

<details>
<summary><strong>Maintainer guide · Repository documentation</strong></summary>

This section explains how to maintain the catalogue and publish updates. It is documentation, not access control; everything in this public repository is visible to visitors.

### Repository structure

| Path | Purpose |
|---|---|
| **index.html** | Main catalogue page structure and metadata |\n| **buyusavadapav.html** | Standalone support page with UPI contribution options and QR code |
| **product.html** | Shared product detail page template, selected using a product ID in the URL |
| **assets/product.js** | Loads product details, metadata, CTA labels, highlights, and optional screenshot galleries |\n| **assets/vadapav.js** | Builds UPI payment links, renders the QR code, and handles UPI ID copying |\n| **assets/vadapav.css** | Responsive styling scoped to the support page |
| **assets/site-experience.css** | Shared studio design system, responsive polish, and motion styling |
| **assets/site-experience.js** | Lightweight scroll reveals, header state, and hero interaction |
| **assets/style.css** | Layout, colors, responsive styling, and visual design |
| **assets/app.js** | Loads JSON data and renders product cards, search, and filters |
| **assets/logo.png** | Site logo |
| **assets/icons/** | Product icons |
| **assets/screenshots/** | Optional product screenshots used in detail-page galleries |
| **assets/fonts/** | Locally hosted fonts |
| **assets/og.png** | Social-sharing preview image |
| **data/products.json** | Product catalogue and category definitions |
| **data/site.json** | Site name, social links, and footer text |
| **docs/preview.png** | Website preview image |
| **.github/workflows/static.yml** | GitHub Actions workflow for GitHub Pages deployment |

### Add or update a product

Edit **data/products.json** and add a product object inside the top-level **products** array.

Example:

~~~json
{
  "id": "example-project",
  "title": "Example Project",
  "description": "A short description shown on the product card.",
  "details": [
    "A fuller paragraph describing the product.",
    "Another paragraph with useful context."
  ],
  "features": ["First feature", "Second feature"],
  "screenshots": [],
  "type": "website",
  "url": "https://example.com/",
  "price": "Free",
  "icon": "assets/icons/example.png",
  "tags": ["example", "web"],
  "badge": "Latest",
  "button": "Join Telegram"
}
~~~

#### Product fields

| Field | Required? | Purpose |
|---|---|---|
| **id** | Recommended | Stable, unique product ID used in the detail-page URL, for example **example-project**. If omitted, an ID is generated from the title. |
| **title** | Yes | Product name displayed on the card and detail page |
| **type** | Yes | Category key defined in the top-level **types** object |
| **url** | Recommended | Destination opened when the card is selected |
| **description** | Optional | Short description shown on the product card and detail page |
| **details** | Optional | Array of full description paragraphs shown on the detail page |
| **features** | Optional | Array of feature/highlight strings shown on the detail page |
| **icon** | Optional | Relative image path or an HTTP(S) image URL |
| **price** | Optional | Price label, such as **Free** |
| **version** | Optional | Version label, such as **v1.0** |
| **size** | Optional | File or download size, such as **66 MB** |
| **tags** | Optional | Extra search terms for the product |
| **badge** | Optional | Custom text displayed in the product badge, such as **Latest**, **Updated**, or **Viral**. Use an empty string (**""**) or whitespace to hide the badge. |
| **new** | Legacy | If **badge** is omitted, **new: true** still displays the default “Just launched” badge for older product entries. Prefer **badge** for new edits. |
| **button** | Optional | Custom text for this product’s CTA button, such as **Join Telegram**, **Get the app**, or **Visit now**. If omitted or blank, the category’s default action is used. |
| **screenshots** | Optional | Array of screenshot image paths or objects containing **src**, **alt**, and optional **caption**. Omit it or use **[]** to hide the gallery. |

### Product detail pages and screenshot galleries

Every catalogue card opens a dedicated page using **product.html?id=PRODUCT_ID**. Each product page can show the product icon, custom badge, description, additional details, feature highlights, available metadata, and its CTA button.

Use a stable **id** for each product. The detail page uses that ID to find the right product in **data/products.json**. The catalogue card itself never opens the external destination directly; the destination is opened from the CTA on the detail page.

#### Add screenshots

The **screenshots** field is optional. Add one or more image paths or image objects:

~~~json
"screenshots": [
  {
    "src": "assets/screenshots/example-1.png",
    "alt": "Main screen of Example Project",
    "caption": "The main screen"
  },
  {
    "src": "assets/screenshots/example-2.png",
    "alt": "Settings screen of Example Project",
    "caption": "Settings and preferences"
  }
]
~~~

Use an empty array (**[]**) or omit **screenshots** when a product has no images. The gallery automatically stays hidden when there are no valid images. Screenshots can be stored in this repository or referenced using a public HTTPS image URL. Use descriptive **alt** text for accessibility.

### Customize a product button

Add a `button` value to an individual product in **data/products.json** to override the button text for that product only.

~~~json
{
  "title": "StreamVerseOG",
  "type": "other",
  "url": "https://t.me/example",
  "button": "Join Telegram"
}
~~~

Use any short label you like, such as **Join Now**, **Download**, **Get the App**, **Watch Now**, or **Explore**. If `button` is missing, empty, or contains only spaces, the website uses the default action from that product's category in the `types` object (for example, **Open**, **Open site**, or **Download APK**). This changes only the displayed button label; the product destination remains the `url` value.

Keep product type values consistent with the keys in the **types** object. The current renderer creates category filters from the types used by the products in the catalogue.

### Available product types

The top-level **types** object in **data/products.json** defines each category's label and card action.

| Type key | Label | Card action |
|---|---|---|
| **website** | Websites | Open site |
| **apk** | Android apps | Download APK |
| **exe** | Windows apps | Download EXE |
| **tool** | Tools | Open tool |
| **other** | More | Open |

The optional **platform** value is displayed in the product card metadata. For example, **apk** uses **Android** and **exe** uses **Windows**.

For APK and EXE products, use a release or download destination that actually contains the relevant file. A GitHub release page is a valid destination when the download is attached to that release.

### Add or replace a product icon

1. Add the image to **assets/icons/**.
2. Set the product's **icon** field to its path, for example **assets/icons/example.png**.
3. Use a square image where possible so it fits the product icon container.
4. Match the filename's capitalization exactly; GitHub Pages paths are case-sensitive.

### Update site-level text

Edit **data/site.json** to update the site-level settings:

- **name** is used to build the browser document title.
- **footer** controls the footer text.
- **socials** stores the site's social links and labels.
- **handle**, **bio**, and **avatar** store additional site profile data.

The main page headings, navigation labels, and CTA copy are written in **index.html**.

### Test before publishing

The site loads JSON using **fetch**, so run it through a local web server instead of opening **index.html** directly.

~~~bash
python3 -m json.tool data/products.json
python3 -m json.tool data/site.json
python3 -m http.server 8000
~~~

Then open [http://localhost:8000](http://localhost:8000) in your browser.

Before committing, check that:

- Both JSON files parse successfully.
- Every product uses a valid type key.
- Product URLs point to the intended destinations.
- Every referenced icon exists in **assets/icons/**.
- Release labels, versions, and sizes are accurate.

### Deploy to GitHub Pages

The workflow in **.github/workflows/static.yml**:

- Runs when commits are pushed to **main**.
- Can also be started manually from the repository's **Actions** tab.
- Uploads the repository contents as the Pages artifact.
- Deploys the artifact to GitHub Pages.

Check the repository configuration:

1. Open **Settings → Pages**.
2. Set the build and deployment source to **GitHub Actions**.
3. Open **Actions** and confirm that the deployment workflow completed successfully.

Live website: https://fullstackfailures.github.io/OurAllProducts/

### Commit changes

~~~bash
git add README.md data/products.json data/site.json assets/
git commit -m "Update product catalogue and documentation"
git push origin main
~~~

Only stage the files you changed. A push to **main** triggers the deployment workflow.

### Security and release hygiene

- Never commit API keys, access tokens, passwords, private certificates, or personal data.
- Treat everything in this public repository—including JSON, images, and release links—as public.
- A collapsed README section is not private; it only keeps maintainer instructions out of the way for casual readers.
- Review release files and destination links before adding them to the public catalogue.
- Keep security demonstrations isolated from personal files, accounts, and production systems.

</details>

---

<div align="center">
  <sub>Built and maintained by The Fullstack Failures.</sub>
</div>
