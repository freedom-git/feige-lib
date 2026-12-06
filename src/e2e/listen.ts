import { Server } from 'http';

/**
 * @param server
 * @param start
 * @param increment
 */
export async function listenForE2e(server: Server, start: number, increment: boolean): Promise<number> {
    if (!Number.isInteger(start) || start < 1 || start > 65535 || server.listening) {
        throw new Error('Invalid E2E listener configuration');
    }
    for (let port = start; port <= 65535; port++) {
        try {
            await new Promise<void>((resolve, reject) => {
                const failed = (err: Error) => {
                    server.removeListener('listening', ready);
                    reject(err);
                };
                const ready = () => {
                    server.removeListener('error', failed);
                    resolve();
                };
                server.once('error', failed).once('listening', ready).listen(port, '127.0.0.1');
            });
            return port;
        } catch (error) {
            if (!increment || error.code !== 'EADDRINUSE' || port === 65535) throw error;
        }
    }
    throw new Error('No E2E port available');
}
