import * as solanaWeb3 from '@solana/web3.js';
import * as bip39 from 'bip39';
// import { derivePath } from 'ed25519-hd-key'; // Optional for HD wallets

export class SolanaService {
  constructor(endpoint = solanaWeb3.clusterApiUrl('mainnet-beta')) {
    this.connection = new solanaWeb3.Connection(endpoint);
  }

  /**
   * Generate a new wallet
   */
  async createWallet(mnemonic = null) {
    let keypair;
    let phrase = mnemonic;
    
    if (phrase) {
      const seed = await bip39.mnemonicToSeed(phrase);
      keypair = solanaWeb3.Keypair.fromSeed(seed.slice(0, 32));
    } else {
      keypair = solanaWeb3.Keypair.generate();
      // Note: Keypair.generate() doesn't give a mnemonic directly 
      // In a real app, we'd use bip39 to generate the seed and then the keypair
      phrase = bip39.generateMnemonic();
      const seed = await bip39.mnemonicToSeed(phrase);
      keypair = solanaWeb3.Keypair.fromSeed(seed.slice(0, 32));
    }

    return {
      address: keypair.publicKey.toString(),
      privateKey: Buffer.from(keypair.secretKey).toString('hex'),
      mnemonic: phrase,
    };
  }

  /**
   * Get balance
   */
  async getBalance(address) {
    const publicKey = new solanaWeb3.PublicKey(address);
    const balance = await this.connection.getBalance(publicKey);
    return balance / solanaWeb3.LAMPORTS_PER_SOL;
  }

  /**
   * Scaffolding for transaction building
   */
  async buildTransaction(fromPubkey, toPubkey, amount) {
    const transaction = new solanaWeb3.Transaction().add(
      solanaWeb3.SystemProgram.transfer({
        fromPubkey: new solanaWeb3.PublicKey(fromPubkey),
        toPubkey: new solanaWeb3.PublicKey(toPubkey),
        lamports: amount * solanaWeb3.LAMPORTS_PER_SOL,
      })
    );
    return transaction;
  }
}
