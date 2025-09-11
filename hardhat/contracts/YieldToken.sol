// SPDX-License-Identifier: MIT
// Compatible with OpenZeppelin Contracts ^5.4.0
pragma solidity ^0.8.27;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Burnable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract YieldToken is ERC20, ERC20Burnable, Ownable {
    uint256 public immutable unlockTime;  // timestamp when lock ends
    address public immutable lockedOwner; // owner whose balance is locked

    constructor(address initialOwner, uint256 lockDuration)
        ERC20("YieldToken", "YTK")
        Ownable(initialOwner)
    {
        lockedOwner = initialOwner;
        unlockTime = block.timestamp + lockDuration; // e.g., 30 days
        _mint(msg.sender,1000);
    }

    function decimals() public pure override returns (uint8) {
        return 2;
    }

    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }

    /// @dev Override transfer functions to enforce lock
    function _update(address from, address to, uint256 value) internal override {
        // If the locked owner is transferring before unlockTime → block it
        if (from == lockedOwner && block.timestamp < unlockTime) {
            revert("Locked: tokens not transferable yet");
        }
        super._update(from, to, value);
    }
}
