// apollo/client.js
import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';

// Create the HTTP link
const httpLink = createHttpLink({
  uri: 'http://10.0.2.2:4000/graphql', // Use your dev IP or ngrok URL in production
});

// Error handler for GraphQL and network errors
const errorLink = onError(({ graphQLErrors, networkError }) => {
  if (graphQLErrors) {
    graphQLErrors.forEach(({ message, locations, path }) => {
      console.error(
        `[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`
      );
    });
  }

  if (networkError) {
    console.error(`[Network error]: ${networkError}`);
  }
});

// Default (unauthenticated) authLink
let authLink = setContext((_, { headers }) => ({
  headers: {
    ...headers,
  },
}));

// Allow dynamic update of the access token
export const updateApolloClient = (accessToken) => {
  authLink = setContext((_, { headers }) => ({
    headers: {
      ...headers,
      authorization: accessToken ? `Bearer ${accessToken}` : '',
    },
  }));

  // Re-create client with new authLink
  client.setLink(errorLink.concat(authLink).concat(httpLink));
};

// Create the Apollo client with initial links
const client = new ApolloClient({
  link: errorLink.concat(authLink).concat(httpLink),
  cache: new InMemoryCache(),
});

export default client;
