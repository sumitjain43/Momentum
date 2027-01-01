const mongoScheme = /^mongodb(?:\+srv)?:\/\//i;
const disposableDatabaseName = /^(?:test|testing|sandbox|memory|ci)(?:[-_].*)?$|(?:^|[-_])(?:test|testing|sandbox|memory|ci)(?:[-_].*)?$/i;

function databaseNameFromUri(uri) {
  try {
    const parsed = new globalThis.URL(uri);
    return decodeURIComponent(parsed.pathname.replace(/^\/+/, "").split("?")[0]);
  } catch {
    return "";
  }
}

export function isDisposableDatabaseName(name) {
  return disposableDatabaseName.test(String(name || "").trim());
}

export function getDisposableMongoTestConfig(env = process.env) {
  const uri = String(env.MONGODB_TEST_URI || "").trim();
  if (!uri) return null;

  const dbName = String(env.MONGODB_TEST_DB_NAME || databaseNameFromUri(uri)).trim();
  const reasons = [];
  if (!mongoScheme.test(uri)) reasons.push("MONGODB_TEST_URI must use the mongodb:// or mongodb+srv:// scheme.");
  if (env.MONGODB_URI && uri === String(env.MONGODB_URI).trim()) reasons.push("MONGODB_TEST_URI must not equal MONGODB_URI.");
  if (!isDisposableDatabaseName(dbName)) reasons.push("MONGODB_TEST_DB_NAME or the URI database name must identify a test, sandbox, memory, or CI database.");

  if (reasons.length) {
    const error = new Error(reasons.join(" "));
    error.code = "UNSAFE_MONGODB_TEST_CONFIG";
    throw error;
  }

  return { uri, dbName };
}

export function mongoIntegrationSkipReason(env = process.env) {
  if (!env.MONGODB_TEST_URI) return "MONGODB_TEST_URI is not configured; disposable MongoDB integration tests are opt-in.";
  try {
    getDisposableMongoTestConfig(env);
    return "";
  } catch (error) {
    return error.message;
  }
}
