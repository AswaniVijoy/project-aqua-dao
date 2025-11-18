//SPDX-License-Identifier:MIT
pragma solidity ^0.8.27;

import  "@openzeppelin/contracts/access/Ownable.sol";

contract AgroContract is Ownable {
    constructor(address initialOwner) Ownable(initialOwner) {}
    struct AgroData {
        string plant;
        string fish;
        string fishcount;
        uint256 expense;
        address proposer;
        string date;
    }

    mapping(uint256 => AgroData) public Agro;

    function registerAgro(
        uint256 _id,    
        string memory _plant,
        string memory _fish,
        string memory _fishcount,
        uint256 _expense,
        address _proposer,
        string memory _date
    ) public {
        Agro[_id] = AgroData(_plant,_fish,_fishcount,_expense, _proposer, _date);
    }
}
