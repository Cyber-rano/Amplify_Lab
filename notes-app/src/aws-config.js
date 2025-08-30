const awsConfig = {
  // ---- Region (top-right of AWS console) ----
  aws_project_region: "us-east-1",              // e.g. "us-east-1"
  aws_cognito_region: "us-east-1",

  // ---- Cognito User Pool identifiers ----
  aws_user_pools_id: "us-east-1_HhWW5jfPq",         // e.g. "us-east-1_AbCdEf123"
  aws_user_pools_web_client_id: "7pcbjrhpqr9vn8omtbq0isci4l", // from your screenshot

  // ---- OAuth / Hosted UI ----
  oauth: {
    domain: "https://us-east-1hhww5jfpq.auth.us-east-1.amazoncognito.com",
    scope: ["email", "openid", "profile"],
    redirectSignIn: "http://localhost:3000/",
    redirectSignOut: "http://localhost:3000/",
    responseType: "code", // Authorization code grant
  },

  // ---- AppSync (GraphQL) – if you’ve created it already ----
  aws_appsync_graphqlEndpoint: "https://qmzsuafnxfdn7eb7klitaa44ny.appsync-api.us-east-1.amazonaws.com/graphql", // optional for now
  aws_appsync_region: "us-east-1",                           // e.g. "us-east-1"
  aws_appsync_authenticationType: "AMAZON_COGNITO_USER_POOLS",
};

export default awsConfig;