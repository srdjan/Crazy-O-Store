# Crazy-O-Store

> E-commerce phone catalog single-page application

A demonstration e-commerce application showcasing a phone catalog with detailed specifications, search functionality, and image galleries. Built as a learning project for single-page application development.

## Features

- **Phone Catalog**: Browse 20+ Android phones with detailed specifications
- **Search & Filter**: Real-time search and sorting capabilities
- **Product Details**: Comprehensive specifications including battery, connectivity, hardware
- **Image Gallery**: Multiple product images with interactive selection
- **Responsive Design**: Optimized for various screen sizes
- **Secure**: Implemented security headers, XSS protection, and path traversal prevention

## Technology Stack

- **Frontend**: AngularJS (legacy version), HTML5, CSS3, Bootstrap
- **Backend**: Node.js HTTP server
- **Testing**: Jasmine, JsTestDriver
- **Code Quality**: ESLint, Prettier, EditorConfig

## Prerequisites

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0

## Getting Started

### Installation

1. Clone the repository:
```bash
git clone https://github.com/srdjan/Crazy-O-Store.git
cd Crazy-O-Store
```

2. Install dependencies:
```bash
npm install
```

### Running the Application

Start the development server:
```bash
npm start
```

Or use the shorthand:
```bash
npm run dev
```

The application will be available at: **http://localhost:8000**

### Building for Production

Currently, this is a development-focused application. For production deployment:

1. Ensure all dependencies are installed
2. Review and update security configurations
3. Consider implementing additional optimizations (minification, bundling)

### Running Tests

Run unit tests:
```bash
npm run test:unit
```

Run end-to-end tests:
```bash
npm run test:e2e
```

Run all tests:
```bash
npm test
```

### Code Quality

Run linting:
```bash
npm run lint
```

Fix linting issues automatically:
```bash
npm run lint:fix
```

Format code with Prettier:
```bash
npm run format
```

Check code formatting:
```bash
npm run format:check
```

### Security Auditing

Check for security vulnerabilities:
```bash
npm run security:audit
```

Attempt to fix vulnerabilities automatically:
```bash
npm run security:fix
```

## Project Structure

```
Crazy-O-Store/
├── app/                    # Application source code
│   ├── css/               # Stylesheets
│   │   ├── bootstrap.css
│   │   └── docs.css
│   ├── img/               # Images and assets
│   │   └── phones/        # Product images
│   ├── js/                # JavaScript application code
│   │   ├── controllers.js # AngularJS controllers
│   │   ├── services.js    # AngularJS services
│   │   ├── filters.js     # Custom filters
│   │   └── widgets.js     # Custom widgets
│   ├── lib/               # Third-party libraries
│   │   └── angular/       # AngularJS framework
│   ├── partials/          # HTML partial templates
│   │   ├── home.html
│   │   ├── phone-list.html
│   │   ├── phone-detail.html
│   │   └── login.html
│   ├── phones/            # Product data (JSON)
│   ├── index.html         # Main application entry point
│   └── web-server.js      # Node.js development server
├── config/                # Test configuration
├── scripts/               # Build and test scripts
├── test/                  # Test suite
│   ├── e2e/              # End-to-end tests
│   ├── unit/             # Unit tests
│   └── lib/              # Testing libraries
├── .editorconfig         # Editor configuration
├── .eslintrc.json        # ESLint configuration
├── .gitignore            # Git ignore rules
├── .prettierrc           # Prettier configuration
├── package.json          # Project dependencies and scripts
└── README.md             # This file
```

## Routes

The application supports the following routes:

- **/** or **#/home** - Home page
- **#/phones** - Phone catalog listing
- **#/phones/:phoneId** - Individual phone details
- **#/admin** - Admin section (placeholder)
- **#/about** - About page (placeholder)

## API Endpoints

This application uses static JSON files for data:

- **GET /phones/phones.json** - List all phones
- **GET /phones/:phoneId.json** - Get specific phone details

## Security Features

This application implements several security best practices:

- **Content Security Policy (CSP)**: Prevents XSS attacks
- **X-Frame-Options**: Prevents clickjacking
- **X-Content-Type-Options**: Prevents MIME-sniffing attacks
- **Path Traversal Protection**: Validates and sanitizes file paths
- **XSS Protection**: HTML escaping for all user-supplied content
- **Security Headers**: Comprehensive HTTP security headers

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

**Note**: This application uses legacy AngularJS. For better browser support and modern features, consider migrating to a modern framework.

## Development

### Code Style

This project uses:
- **ESLint** for JavaScript linting
- **Prettier** for code formatting
- **EditorConfig** for consistent editor settings

Configuration files are included in the repository.

### Adding New Phones

1. Create a new JSON file in `app/phones/` directory
2. Follow the existing phone JSON structure
3. Add product images to `app/img/phones/`
4. Update `app/phones/phones.json` to include the new phone in the catalog

### Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Run tests and linting: `npm test && npm run lint`
5. Commit your changes: `git commit -am 'Add new feature'`
6. Push to the branch: `git push origin feature/my-feature`
7. Submit a pull request

## Known Issues & Limitations

- Uses legacy AngularJS v0.9.15 (circa 2010)
- No build system for asset optimization
- Limited mobile responsiveness
- Basic search functionality (client-side only)
- No authentication or user management
- No shopping cart or checkout functionality

## Future Improvements

See [ANALYSIS_AND_IMPROVEMENTS.md](./ANALYSIS_AND_IMPROVEMENTS.md) for a comprehensive analysis and improvement recommendations covering:

- Migration to modern frameworks (React, Vue, or Angular)
- Performance optimizations
- Enhanced security measures
- Improved accessibility (WCAG 2.1 AA compliance)
- Modern build pipeline
- Comprehensive testing
- CI/CD integration

## License

MIT License - See LICENSE file for details

## Authors

- Original Author: Djidja8
- Contributors: See GitHub contributors list

## Acknowledgments

- AngularJS team for the original framework
- Bootstrap team for the CSS framework
- All contributors who have helped improve this project

## Support

For questions, issues, or suggestions:
- Open an issue on GitHub
- Check existing documentation
- Review the analysis document for improvement suggestions

## Version History

### v1.1.0 (2025)
- Added comprehensive security improvements
- Implemented security headers and CSP
- Fixed path traversal vulnerability
- Added ESLint, Prettier, and EditorConfig
- Improved documentation
- Enhanced HTML5 structure and accessibility

### v1.0.0 (2011)
- Initial release
- Basic phone catalog functionality
- Search and filter capabilities
- Image gallery

---

**Note**: This is a demonstration/learning project. For production use, significant modernization is recommended. See the analysis document for detailed recommendations.
