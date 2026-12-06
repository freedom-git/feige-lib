import { createServer } from 'http';
import { AddressInfo } from 'net';
import { listenForE2e } from './listen';

it('只报告自己绑定的端口，固定端口模式不借用其他监听器', async () => {
    const blocker = createServer();
    const local = createServer();
    const ci = createServer();
    await new Promise<void>((resolve) => blocker.listen(0, '127.0.0.1', resolve));
    const start = (blocker.address() as AddressInfo).port;
    try {
        const port = await listenForE2e(local, start, true);
        expect(port).toBeGreaterThan(start);
        expect((local.address() as AddressInfo).port).toBe(port);
        await expect(listenForE2e(ci, start, false)).rejects.toMatchObject({ code: 'EADDRINUSE' });
        expect(ci.listening).toBe(false);
    } finally {
        for (const server of [ci, local, blocker]) {
            if (server.listening) await new Promise((resolve) => server.close(resolve));
        }
    }
});
