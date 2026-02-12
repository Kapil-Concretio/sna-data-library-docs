import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'SNA Data Library',
  tagline: 'Aptify to Salesforce Migration Documentation',
  favicon: 'img/favicon.ico',

  // Set the production url of your site here
  url: 'https://kapil-concretio.github.io',
  // Set the /<baseUrl>/ pathname under which your site is served
  baseUrl: '/sna-data-library-docs/',

  // GitHub pages deployment config
  organizationName: 'Kapil-Concretio',
  projectName: 'sna-data-library-docs',
  deploymentBranch: 'gh-pages',
  trailingSlash: false,

  onBrokenLinks: 'warn',
  onBrokenMarkdownLinks: 'warn',

  // Enable Mermaid diagrams
  markdown: {
    mermaid: true,
  },
  themes: ['@docusaurus/theme-mermaid'],

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    // Replace with your project's social card
    image: 'img/docusaurus-social-card.jpg',
    navbar: {
      title: 'SNA Data Library',
      logo: {
        alt: 'SNA Logo',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docsSidebar',
          position: 'left',
          label: 'Documentation',
        },
        {
          href: 'https://github.com/Kapil-Concretio/sna-data-library-docs',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Documentation',
          items: [
            {
              label: 'Getting Started',
              to: '/',
            },
            {
              label: 'Field Mappings',
              to: '/objects',
            },
          ],
        },
        {
          title: 'Resources',
          items: [
            {
              label: 'Transforms',
              to: '/transforms',
            },
            {
              label: 'Data Flow',
              to: '/diagrams/data-flow',
            },
          ],
        },
        {
          title: 'Tools',
          items: [
            {
              label: 'Error Review',
              to: '/tools/failed-records',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} SNA Data Library Documentation.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['python', 'json', 'bash'],
    },
    mermaid: {
      theme: {
        light: 'neutral',
        dark: 'dark',
      },
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
