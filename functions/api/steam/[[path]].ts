import { proxyRequest } from '../../../proxy/handler';

export const onRequest = (context: Parameters<typeof proxyRequest>[1]) =>
  proxyRequest('api/steam', context);
