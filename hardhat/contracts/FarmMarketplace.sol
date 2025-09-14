// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "./FarmToken.sol";
import "./YieldToken.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract AgriShare1155 is FarmToken {
    using Strings for uint256;

    struct Unit {
        uint256 totalShares;
        uint256 pricePerShare; // in wei
        uint256 soldShares;
        bool active;
        address farmer;        // farmer who owns this unit
        uint256 balance;       // ETH collected for this unit
    }

    uint256 public nextUnitId = 1;
    mapping(uint256 => Unit) public units;

    IERC20 public immutable yieldToken;

    event UnitCreated(uint256 unitId, uint256 totalShares, uint256 pricePerShare, address farmer);
    event SharePurchased(uint256 unitId, address buyer, uint256 shares);
    event FundsWithdrawn(uint256 unitId, address farmer, uint256 amount);

    constructor(address yieldTokenAddr) FarmToken(msg.sender) {
           yieldToken = IERC20(yieldTokenAddr);
    }

    ///  Create a new farming unit
    function createUnit(uint256 totalShares, uint256 pricePerShare, address farmerAdd) public onlyOwner {
        require(totalShares > 0, "Shares must be > 0");
        require(pricePerShare > 0, "Price must be > 0");

         units[nextUnitId] = Unit({
            totalShares: totalShares,
            pricePerShare: pricePerShare,
            soldShares: 0,
            active: true,
            farmer: farmerAdd,
            balance: 0
        });

         emit UnitCreated(nextUnitId, totalShares, pricePerShare, farmerAdd);
        nextUnitId++;
    }

    ///  Buy shares in a specific unit
    function buyShares(uint256 unitId, uint256 shareAmount) external payable {
        Unit storage unit = units[unitId];
        require(unit.active, "Unit not active");
        require(unit.soldShares + shareAmount <= unit.totalShares, "Not enough shares");
        // require(msg.value == shareAmount * unit.pricePerShare, "Incorrect ETH sent");

        uint256 cost = shareAmount * unit.pricePerShare;
        require(yieldToken.transferFrom(msg.sender, address(this), cost), "Token transfer failed");
        unit.soldShares += shareAmount;
        unit.balance += cost;

        // Mint ERC1155 tokens to buyer
        _mint(msg.sender, unitId, shareAmount, "");

        emit SharePurchased(unitId, msg.sender, shareAmount);
    }

    ///  Withdraw collected funds (Farmer)
    function withdrawFunds(uint256 unitId) external {
        Unit storage unit = units[unitId];
        require(msg.sender == unit.farmer, "Not farmer of this unit");
        require(unit.balance > 0, "No funds");

        uint256 amount = unit.balance;
        unit.balance = 0;

         require(yieldToken.transfer(unit.farmer, amount), "Transfer failed");

        emit FundsWithdrawn(unitId, unit.farmer, amount);
    }

    ///  Metadata URI for each unit
    function uri(uint256 tokenId) public view override returns (string memory) {
        return string(abi.encodePacked(super.uri(tokenId), tokenId.toString(), ".json"));
    }
}
