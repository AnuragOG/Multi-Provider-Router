import Head from 'next/head';

export default function Home() {
  return (
    <div style={{ 
      fontFamily: 'system-ui, -apple-system, sans-serif',
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '2rem'
    }}>
      <Head>
        <title>Multi-Provider Request Router</title>
        <meta name="description" content="API Gateway with automatic failover" />
      </Head>

      <main>
        <h1>Multi-Provider Request Router</h1>
        <p>API Gateway with automatic failover and session-based routing</p>

        <section style={{ marginTop: '2rem' }}>
          <h2>API Endpoints</h2>
          
          <div style={{ 
            background: '#f5f5f5', 
            padding: '1rem', 
            borderRadius: '8px',
            marginBottom: '1rem'
          }}>
            <h3>POST /api/request</h3>
            <p>Main request endpoint - routes to providers with automatic failover</p>
            <pre style={{ 
              background: '#fff', 
              padding: '1rem', 
              borderRadius: '4px',
              overflow: 'auto'
            }}>
{`{
  "userId": "u1",
  "sessionId": "s1",
  "data": "test message"
}`}
            </pre>
          </div>

          <div style={{ 
            background: '#f5f5f5', 
            padding: '1rem', 
            borderRadius: '8px',
            marginBottom: '1rem'
          }}>
            <h3>GET /api/health</h3>
            <p>Health check endpoint - returns system status</p>
          </div>

          <div style={{ 
            background: '#f5f5f5', 
            padding: '1rem', 
            borderRadius: '8px',
            marginBottom: '1rem'
          }}>
            <h3>GET /api/sessions</h3>
            <p>Debug endpoint - lists all active sessions (in-memory storage only)</p>
          </div>
        </section>

        <section style={{ marginTop: '2rem' }}>
          <h2>CURL Examples</h2>
          
          <div style={{ marginBottom: '1rem' }}>
            <h4>Normal Request</h4>
            <pre style={{ 
              background: '#2d2d2d', 
              color: '#f8f8f2',
              padding: '1rem', 
              borderRadius: '4px',
              overflow: 'auto'
            }}>
{`curl -X POST http://localhost:3000/api/request \\
  -H "Content-Type: application/json" \\
  -d '{
    "userId": "u1",
    "sessionId": "s1",
    "data": "test message"
  }'`}
            </pre>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <h4>Test Failover (Force Provider A to Fail)</h4>
            <pre style={{ 
              background: '#2d2d2d', 
              color: '#f8f8f2',
              padding: '1rem', 
              borderRadius: '4px',
              overflow: 'auto'
            }}>
{`curl -X POST "http://localhost:3000/api/mock/a?fail=true" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer test-key-provider-a" \\
  -d '{"data": "test"}'`}
            </pre>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <h4>Check Health</h4>
            <pre style={{ 
              background: '#2d2d2d', 
              color: '#f8f8f2',
              padding: '1rem', 
              borderRadius: '4px',
              overflow: 'auto'
            }}>
{`curl http://localhost:3000/api/health`}
            </pre>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <h4>View Sessions</h4>
            <pre style={{ 
              background: '#2d2d2d', 
              color: '#f8f8f2',
              padding: '1rem', 
              borderRadius: '4px',
              overflow: 'auto'
            }}>
{`curl http://localhost:3000/api/sessions`}
            </pre>
          </div>
        </section>

        <section style={{ marginTop: '2rem' }}>
          <h2>Features</h2>
          <ul>
            <li>✅ Provider Registry with configurable authentication</li>
            <li>✅ Session-based provider consistency</li>
            <li>✅ Automatic failover on provider failure</li>
            <li>✅ Comprehensive logging</li>
            <li>✅ MongoDB or in-memory session storage</li>
            <li>✅ Mock providers with configurable failure rates</li>
          </ul>
        </section>

        <section style={{ marginTop: '2rem' }}>
          <h2>Providers</h2>
          <table style={{ 
            width: '100%', 
            borderCollapse: 'collapse',
            marginTop: '1rem'
          }}>
            <thead>
              <tr style={{ background: '#f5f5f5' }}>
                <th style={{ padding: '0.5rem', textAlign: 'left', border: '1px solid #ddd' }}>Provider</th>
                <th style={{ padding: '0.5rem', textAlign: 'left', border: '1px solid #ddd' }}>Priority</th>
                <th style={{ padding: '0.5rem', textAlign: 'left', border: '1px solid #ddd' }}>Auth Type</th>
                <th style={{ padding: '0.5rem', textAlign: 'left', border: '1px solid #ddd' }}>Stability</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>Provider A</td>
                <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>1 (Primary)</td>
                <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>Bearer Token</td>
                <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>Unstable (~10% fail)</td>
              </tr>
              <tr>
                <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>Provider B</td>
                <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>2 (Backup)</td>
                <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>API Key Header</td>
                <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>Stable (~2% fail)</td>
              </tr>
              <tr>
                <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>Provider C</td>
                <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>3 (Fallback)</td>
                <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>Query Parameter</td>
                <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>Always Available</td>
              </tr>
            </tbody>
          </table>
        </section>
      </main>

      <footer style={{ 
        marginTop: '4rem', 
        paddingTop: '2rem', 
        borderTop: '1px solid #ddd',
        color: '#666'
      }}>
        <p>Multi-Provider Request Router v1.0.0</p>
        <p>Built with Next.js, TypeScript, and Node.js</p>
      </footer>
    </div>
  );
}
