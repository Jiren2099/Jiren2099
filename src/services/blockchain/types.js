/**
 * Unified Crypto Asset Model
 */
export const ASSET_TYPES = {
  NATIVE: 'native',
  TOKEN: 'token',
};

export const NETWORKS = {
  ETHEREUM: 'ethereum',
  BITCOIN: 'bitcoin',
  SOLANA: 'solana',
  POLYGON: 'polygon',
  BSC: 'bsc',
};

export class CryptoAsset {
  constructor({ symbol, name, network, type, address = null, decimals = 18 }) {
    this.symbol = symbol;
    this.name = name;
    this.network = network;
    this.type = type;
    this.address = address; // Contract address for tokens
    this.decimals = decimals;
  }
}

export const SUPPORTED_ASSETS = [
  new CryptoAsset({ symbol: 'BTC', name: 'Bitcoin', network: NETWORKS.BITCOIN, type: ASSET_TYPES.NATIVE, decimals: 8 }),
  new CryptoAsset({ symbol: 'ETH', name: 'Ethereum', network: NETWORKS.ETHEREUM, type: ASSET_TYPES.NATIVE, decimals: 18 }),
  new CryptoAsset({ symbol: 'SOL', name: 'Solana', network: NETWORKS.SOLANA, type: ASSET_TYPES.NATIVE, decimals: 9 }),
  new CryptoAsset({ symbol: 'MATIC', name: 'Polygon', network: NETWORKS.POLYGON, type: ASSET_TYPES.NATIVE, decimals: 18 }),
  new CryptoAsset({ symbol: 'BNB', name: 'Binance Smart Chain', network: NETWORKS.BSC, type: ASSET_TYPES.NATIVE, decimals: 18 }),
];
