export const oktaConfig = {
  clientId: '0oafg66oa10XO6g6l5d7',
  issuer: 'https://dev-02210223.okta.com/oauth2/default',
  redirectUri: 'http://localhost:3000/oktalogin', // this makes it so redirects to login if not logged in for secure routes
  scopes: ['openid', 'profile', 'email'],
  pkce: true,
  disableHttpsCheck: true,
};
