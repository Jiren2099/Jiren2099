import { ethers } from 'ethers';

export class EthereumService {
  constructor(network, rpcUrl) {
    this.network = network;
    this.provider = rpcUrl ? new ethers.JsonRpcProvider(rpcUrl) : null;
  }

  /**
   * Generate a new wallet from mnemonic or random
   */
  async createWallet(mnemonic = null) {
    let wallet;
    if (mnemonic) {
      wallet = ethers.Wallet.fromPhrase(mnemonic);
    } else {
      wallet = ethers.Wallet.createRandom();
    }
    return {
      address: wallet.address,
      privateKey: wallet.privateKey,
      mnemonic: wallet.mnemonic?.phrase,
    };
  }

  /**
   * Get balance for an address
   */
  async getBalance(address) {
    if (!this.provider) throw new Error('Provider not initialized');
    const balance = await this.provider.getBalance(address);
    return ethers.formatEther(balance);
  }

  /**
   * Scaffolding for transaction building
   */
  async buildTransaction(to, amount, data = '0x') {
    return {
      to,
      value: ethers.parseEther(amount.toString()),
      data,
    };
  }

  /**
   * Scaffolding for transaction signing
   */
  async signTransaction(wallet, tx) {
    return await wallet.signTransaction(tx);
  }
}
