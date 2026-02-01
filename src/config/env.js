const Joi = require('joi');

/**
 * Environment variables schema validation
 */
const envVarsSchema = Joi.object({
  PORT: Joi.number().default(5000),
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  MONGODB_URI: Joi.string().required().description('MongoDB connection URI'),
  MONGODB_URI_TEST: Joi.string().description('Test MongoDB URI'),
  JWT_SECRET: Joi.string().required().description('JWT secret key'),
  JWT_EXPIRE: Joi.string().default('7d').description('JWT expiration time'),
}).unknown();

/**
 * Validate environment variables
 */
const { value: envVars, error } = envVarsSchema.validate(process.env);

if (error) {
  throw new Error(`❌ Environment validation error: ${error.message}`);
}

module.exports = {
  port: envVars.PORT,
  nodeEnv: envVars.NODE_ENV,
  mongoose: {
    uri: envVars.MONGODB_URI,
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    },
  },
  jwt: {
    secret: envVars.JWT_SECRET,
    expire: envVars.JWT_EXPIRE,
  },
};