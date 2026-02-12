import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  docsSidebar: [
    'intro',
    {
      type: 'category',
      label: 'Business Model',
      items: [
        'business-model/overview',
        'business-model/organizations-vs-companies',
        'business-model/membership-model',
      ],
    },
    {
      type: 'category',
      label: 'Object Mappings',
      items: [
        'objects/index',
        'objects/account',
        'objects/contact',
        'objects/membership',
        'objects/segment',
        'objects/affiliation',
      ],
    },
    {
      type: 'category',
      label: 'Transforms',
      items: [
        'transforms/overview',
        'transforms/reference',
      ],
    },
    {
      type: 'category',
      label: 'Diagrams',
      items: [
        'diagrams/erd',
        'diagrams/data-flow',
      ],
    },
    {
      type: 'category',
      label: 'Tools',
      items: [
        'tools/failed-records',
      ],
    },
  ],
};

export default sidebars;
