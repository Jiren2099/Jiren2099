import { EthereumService } from './ethereum.js';
import { BitcoinService } from './bitcoin.js';
import { SolanaService } from './solana.js';
import { NETWORKS, SUPPORTED_ASSETS } from './types.js';

class BlockchainManager {
  constructor() {
    this.services = {
      [NETWORKS.ETHEREUM]: new EthereumService(NETWORKS.ETHEREUM),
      [NETWORKS.POLYGON]: new EthereumService(NETWORKS.POLYGON),
      [NETWORKS.BSC]: new EthereumService(NETWORKS.BSC),
      [NETWORKS.BITCOIN]: new BitcoinService(),
      [NETWORKS.SOLANA]: new SolanaService(),
    };
  }

  getService(network) {
    const service = this.services[network];
    if (!service) {
      throw new Error(`Unsupported network: ${network}`);
    }
    return service;
  }

  /**
   * Generate a multi-chain wallet from a single mnemonic
   */
  async generateMultiChainWallet(mnemonic = null) {
    // 1. Generate or use mnemonic
    const phrase = mnemonic || (await import('bip39')).generateMnemonic();

    // 2. Generate addresses for each supported network
    const results = {};
    
    // Ethereum-based (same address for Eth, Polygon, BSC)
    const ethWallet = await this.services[NETWORKS.ETHEREUM].createWallet(phrase);
    results[NETWORKS.ETHEREUM] = ethWallet;
    results[NETWORKS.POLYGON] = { ...ethWallet };
    results[NETWORKS.BSC] = { ...ethWallet };

    // Bitcoin
    results[NETWORKS.BITCOIN] = await this.services[NETWORKS.BITCOIN].createWallet(phrase);

    // Solana
    results[NETWORKS.SOLANA] = await this.services[NETWORKS.SOLANA].createWallet(phrase);

    return {
      mnemonic: phrase,
      wallets: results,
    };
  }

  /**
   * Unified balance check
   */
  async getBalance(network, address) {
    const service = this.getService(network);
    return await service.getBalance(address);
  }

  getSupportedAssets() {
    return SUPPORTED_ASSETS;
  }
}

export const blockchainManager = new BlockchainManager();
export { NETWORKS, ASSET_TYPES } from './types.js';
