import {abi as GovernTokenABI} from '../abi/GovernTokenABI.js';
import {abi as AgroContractABI } from '../abi/AgroContractABI.js';
import {abi as GovernContractABI} from '../abi/GovernContractABI.js'
import {abi as YieldTokenABI} from '../abi/YieldTokenABI.js'
import {abi as MarketplaceABI} from '../abi/MarketplaceABI.js'

const GovernContractAddr="0xdEE4c23707C94FBA4DE51cCB467560122F3B6fBD";
const AgroContractAddr="0x0FA4c09B3e6c159fFDdd935E6eBA8a32Ce6b3229";
const GovTokenAddr="0xaBAaDe2Cb00E3577fF65f3CeD2E7Fc66F97129c1";
const YieldTokenAddr="0x1a5A49A7356FfaA347EEe5A8a8c2314F9c1d0524";
const MarketplaceAddr="0x3ca2eE18A1840A4F3C464726Dbf95EDBbca8B1eD";

export const GovernorDeployBlock = 3124619;

export {
  GovernTokenABI, GovTokenAddr,
  AgroContractABI, AgroContractAddr,
  GovernContractABI, GovernContractAddr,
  YieldTokenABI, YieldTokenAddr,
  MarketplaceABI, MarketplaceAddr
}