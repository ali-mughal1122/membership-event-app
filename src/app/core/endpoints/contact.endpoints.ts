export const ContactEndpoints = [
  {
    baseUrl: 'api',
    name: 'contact',
    alias: 'submitContact',
    path: '',
    noToken: true,
    runAt: 'onDemand',
  },
];

export const ContactEndpointsMapping = {
  SubmitContact: 'submitContact',
};
